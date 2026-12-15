use std::collections::HashMap;

use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Currency, TransactionKind, User, Wallet, WalletPolicy};

#[laravel::input(fills = Wallet)]
#[validate(authenticated)]
pub struct StoreWallet {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required)]
    pub currency: Currency,
    #[validate(required, decimal(0, 2), min_value(0))]
    pub initial_balance: Decimal,
}

#[laravel::input(fills = Wallet)]
#[validate(authorize(WalletPolicy::update, route("wallet")))]
pub struct UpdateWallet {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required)]
    pub currency: Currency,
    #[validate(required, decimal(0, 2), min_value(0))]
    pub initial_balance: Decimal,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct WalletItem {
    id: u64,
    name: String,
    currency: Currency,
    initial_balance: Decimal,
    current_balance: Decimal,
    transactions_count: u64,
}

#[derive(db::FromRow)]
struct WalletKindTotal {
    wallet_id: u64,
    kind: TransactionKind,
    total: Decimal,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let wallets = Wallet::query()
        .filter(Wallet::user_id.eq(user.id))
        .with_count(Wallet::transactions)
        .order_by(Wallet::created_at.asc())
        .order_by(Wallet::id.asc())
        .get()
        .await?;

    let totals = db::query!(
        "SELECT wallet_id, kind, COALESCE(SUM(amount), 0) AS total
         FROM transactions
         WHERE user_id = {user.id}
         GROUP BY wallet_id, kind"
    )
    .select_as::<WalletKindTotal>()
    .await?;

    let mut net_deltas: HashMap<u64, Decimal> = HashMap::new();
    for row in totals {
        let entry = net_deltas.entry(row.wallet_id).or_insert_with(|| Decimal::from(0));
        match row.kind {
            TransactionKind::Income => *entry = (&*entry + &row.total).round(2),
            TransactionKind::Expense => *entry = (&*entry - &row.total).round(2),
        }
    }

    let items: Vec<WalletItem> = wallets
        .into_iter()
        .map(|wallet| {
            let delta = net_deltas.get(&wallet.id).cloned().unwrap_or_else(|| Decimal::from(0));
            let current_balance = (&wallet.initial_balance + &delta).with_scale(2);
            let transactions_count = wallet.transactions.count();

            WalletItem {
                id: wallet.id,
                name: wallet.name,
                currency: wallet.currency,
                initial_balance: wallet.initial_balance.with_scale(2),
                current_balance,
                transactions_count,
            }
        })
        .collect();

    Ok(inertia::render(
        "Wallets/Index",
        props! {
            wallets => items,
            currencies => Currency::ALL,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreWallet>,
) -> laravel::Result<Redirect> {
    create!(Wallet { user: &user, ..input }).await?;

    Ok(redirect!(index).with("status", "Wallet created."))
}

pub async fn update(mut wallet: Wallet, Valid(input): Valid<UpdateWallet>) -> laravel::Result<Redirect> {
    update!(wallet { ..input }).await?;

    Ok(redirect!(index).with("status", "Wallet updated."))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, wallet: Wallet) -> laravel::Result<Redirect> {
    user.authorize(WalletPolicy::delete, &wallet).await?;

    wallet.delete().await?;

    Ok(redirect!(index).with("status", "Wallet deleted."))
}
