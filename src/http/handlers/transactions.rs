use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Category, Currency, Transaction, TransactionKind, TransactionPolicy, User, Wallet};

#[laravel::query]
pub struct TransactionFilters {
    pub search: Option<String>,
    pub kind: Option<TransactionKind>,
    pub wallet_id: Option<u64>,
    pub category_id: Option<u64>,
    pub from: Option<Date>,
    pub to: Option<Date>,
}

#[laravel::input(fills = Transaction)]
#[validate(authenticated)]
pub struct StoreTransaction {
    #[validate(required)]
    pub wallet_id: u64,
    pub category_id: Option<u64>,
    #[validate(required)]
    pub kind: TransactionKind,
    #[validate(required, decimal(0, 2), min_value(0.01))]
    pub amount: Decimal,
    #[validate(max_length(255))]
    pub note: Option<String>,
    #[validate(required)]
    pub transacted_on: Date,
}

#[laravel::input(fills = Transaction)]
#[validate(authorize(TransactionPolicy::update, route("transaction")))]
pub struct UpdateTransaction {
    #[validate(required)]
    pub wallet_id: u64,
    pub category_id: Option<u64>,
    #[validate(required)]
    pub kind: TransactionKind,
    #[validate(required, decimal(0, 2), min_value(0.01))]
    pub amount: Decimal,
    #[validate(max_length(255))]
    pub note: Option<String>,
    #[validate(required)]
    pub transacted_on: Date,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct TransactionItem {
    id: u64,
    wallet_id: u64,
    wallet_name: String,
    currency: Currency,
    category_id: Option<u64>,
    category_name: Option<String>,
    category_color: Option<String>,
    kind: TransactionKind,
    amount: Decimal,
    note: Option<String>,
    transacted_on: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct WalletOption {
    id: u64,
    name: String,
    currency: Currency,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CategoryOption {
    id: u64,
    name: String,
    kind: TransactionKind,
    color: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ActiveFilters {
    search: String,
    kind: Option<TransactionKind>,
    wallet_id: Option<u64>,
    category_id: Option<u64>,
    from: Option<String>,
    to: Option<String>,
}

pub(crate) fn filtered_query(
    user_id: u64,
    filters: &TransactionFilters,
) -> (laravel::db::Builder<Transaction>, Option<String>) {
    let search_term = filters
        .search
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned);

    let mut query = Transaction::query()
        .filter(Transaction::user_id.eq(user_id))
        .with((Transaction::wallet, Transaction::category));

    if let Some(ref search) = search_term {
        query = query.filter(Transaction::note.contains(search));
    }
    if let Some(kind) = filters.kind {
        query = query.filter(Transaction::kind.eq(kind));
    }
    if let Some(wallet_id) = filters.wallet_id {
        query = query.filter(Transaction::wallet_id.eq(wallet_id));
    }
    if let Some(category_id) = filters.category_id {
        query = query.filter(Transaction::category_id.eq(category_id));
    }
    if let Some(from) = filters.from {
        query = query.filter(Transaction::transacted_on.ge(from));
    }
    if let Some(to) = filters.to {
        query = query.filter(Transaction::transacted_on.le(to));
    }

    (query, search_term)
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<TransactionFilters>,
) -> laravel::Result<Page> {
    let (query, search_term) = filtered_query(user.id, &filters);

    let transactions = query
        .order_by(Transaction::transacted_on.desc())
        .order_by(Transaction::id.desc())
        .paginate(15)
        .await?
        .with_query_string()
        .map(|tx| TransactionItem {
            id: tx.id,
            wallet_id: tx.wallet_id,
            wallet_name: tx.wallet.name.clone(),
            currency: tx.wallet.currency,
            category_id: tx.category_id,
            category_name: tx.category.as_ref().map(|c| c.name.clone()),
            category_color: tx.category.as_ref().map(|c| c.color.clone()),
            kind: tx.kind,
            amount: tx.amount.with_scale(2),
            note: tx.note,
            transacted_on: tx.transacted_on.to_string(),
        });

    let wallets: Vec<WalletOption> = Wallet::query()
        .filter(Wallet::user_id.eq(user.id))
        .order_by(Wallet::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|w| WalletOption {
            id: w.id,
            name: w.name,
            currency: w.currency,
        })
        .collect();

    let categories: Vec<CategoryOption> = Category::query()
        .filter(Category::user_id.eq(user.id))
        .order_by(Category::kind.asc())
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| CategoryOption {
            id: c.id,
            name: c.name,
            kind: c.kind,
            color: c.color,
        })
        .collect();

    let active_filters = ActiveFilters {
        search: search_term.unwrap_or_default(),
        kind: filters.kind,
        wallet_id: filters.wallet_id,
        category_id: filters.category_id,
        from: filters.from.map(|d| d.to_string()),
        to: filters.to.map(|d| d.to_string()),
    };

    Ok(inertia::render(
        "Transactions/Index",
        props! {
            transactions,
            wallets,
            categories,
            filters => active_filters,
            today => laravel::time::today().to_string(),
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreTransaction>,
) -> laravel::Result<Redirect> {
    validate_owned_relations(user.id, input.wallet_id, input.category_id, input.kind).await?;

    create!(Transaction { user: &user, ..input }).await?;

    Ok(redirect!(index).with("status", "Transaction recorded."))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut transaction: Transaction,
    Valid(input): Valid<UpdateTransaction>,
) -> laravel::Result<Redirect> {
    validate_owned_relations(user.id, input.wallet_id, input.category_id, input.kind).await?;

    update!(transaction { ..input }).await?;

    Ok(redirect!(index).with("status", "Transaction updated."))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, transaction: Transaction) -> laravel::Result<Redirect> {
    user.authorize(TransactionPolicy::delete, &transaction).await?;

    transaction.delete().await?;

    Ok(redirect!(index).with("status", "Transaction deleted."))
}

async fn validate_owned_relations(
    user_id: u64,
    wallet_id: u64,
    category_id: Option<u64>,
    kind: TransactionKind,
) -> laravel::Result<()> {
    let owns_wallet = Wallet::query()
        .filter(Wallet::id.eq(wallet_id) & Wallet::user_id.eq(user_id))
        .exists()
        .await?;

    if !owns_wallet {
        invalid!(wallet_id => "Selected wallet does not exist.");
    }

    if let Some(cat_id) = category_id {
        let Some(category) = Category::first_where(Category::id.eq(cat_id) & Category::user_id.eq(user_id)).await?
        else {
            invalid!(category_id => "Selected category does not exist.");
        };

        if category.kind != kind {
            invalid!(category_id => "Selected category does not match the transaction type.");
        }
    }

    Ok(())
}
