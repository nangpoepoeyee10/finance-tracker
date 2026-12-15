use std::collections::HashMap;

use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::budgets::parse_month_range;
use crate::models::{Budget, Category, Currency, Transaction, TransactionKind, User, Wallet};

#[laravel::query]
pub struct DashboardFilters {
    pub month: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CurrencySummary {
    currency: Currency,
    wallets_count: u64,
    total_balance: Decimal,
    monthly_income: Decimal,
    monthly_expense: Decimal,
    monthly_net: Decimal,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DashboardBudgetItem {
    id: u64,
    category_name: String,
    category_color: String,
    currency: Currency,
    amount: Decimal,
    spent: Decimal,
    remaining: Decimal,
    percentage: f64,
    is_over_budget: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct RecentTransactionItem {
    id: u64,
    wallet_name: String,
    currency: Currency,
    category_name: Option<String>,
    category_color: Option<String>,
    kind: TransactionKind,
    amount: Decimal,
    note: Option<String>,
    transacted_on: String,
}

#[derive(db::FromRow)]
struct CurrencyKindTotal {
    currency: Currency,
    kind: TransactionKind,
    total: Decimal,
}

#[derive(db::FromRow)]
struct CategoryCurrencySpend {
    category_id: u64,
    currency: Currency,
    spent: Decimal,
}

#[laravel::auth::page(home)]
pub async fn show(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<DashboardFilters>,
) -> laravel::Result<Page> {
    let default_month = laravel::now().format("%Y-%m");
    let (selected_month, (month_start, next_month_start)) = filters
        .month
        .as_deref()
        .and_then(|m| parse_month_range(m).map(|range| (m.to_owned(), range)))
        .unwrap_or_else(|| {
            let range = parse_month_range(&default_month).expect("current month is valid");
            (default_month, range)
        });

    let wallets = Wallet::query().filter(Wallet::user_id.eq(user.id)).get().await?;
    let wallets_count = wallets.len() as u64;

    let categories_count = Category::query().filter(Category::user_id.eq(user.id)).count().await?;
    let transactions_count = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .count()
        .await?;
    let budgets_count = Budget::query().filter(Budget::user_id.eq(user.id)).count().await?;

    let all_time_totals = db::query!(
        "SELECT w.currency, t.kind, COALESCE(SUM(t.amount), 0) AS total
         FROM transactions t
         INNER JOIN wallets w ON w.id = t.wallet_id
         WHERE t.user_id = {user.id}
         GROUP BY w.currency, t.kind"
    )
    .select_as::<CurrencyKindTotal>()
    .await?;

    let monthly_totals = db::query!(
        "SELECT w.currency, t.kind, COALESCE(SUM(t.amount), 0) AS total
         FROM transactions t
         INNER JOIN wallets w ON w.id = t.wallet_id
         WHERE t.user_id = {user.id}
           AND t.transacted_on >= {month_start}
           AND t.transacted_on < {next_month_start}
         GROUP BY w.currency, t.kind"
    )
    .select_as::<CurrencyKindTotal>()
    .await?;

    let zero = Decimal::from(0);
    let mut initial_by_currency: HashMap<Currency, (u64, Decimal)> = HashMap::new();
    for wallet in &wallets {
        let entry = initial_by_currency
            .entry(wallet.currency)
            .or_insert_with(|| (0, zero.clone()));
        entry.0 += 1;
        entry.1 = (&entry.1 + &wallet.initial_balance).round(2);
    }

    let mut all_time_delta: HashMap<Currency, Decimal> = HashMap::new();
    for row in all_time_totals {
        let entry = all_time_delta.entry(row.currency).or_insert_with(|| zero.clone());
        match row.kind {
            TransactionKind::Income => *entry = (&*entry + &row.total).round(2),
            TransactionKind::Expense => *entry = (&*entry - &row.total).round(2),
        }
    }

    let mut monthly_income_map: HashMap<Currency, Decimal> = HashMap::new();
    let mut monthly_expense_map: HashMap<Currency, Decimal> = HashMap::new();
    for row in monthly_totals {
        match row.kind {
            TransactionKind::Income => {
                monthly_income_map.insert(row.currency, row.total);
            }
            TransactionKind::Expense => {
                monthly_expense_map.insert(row.currency, row.total);
            }
        }
    }

    let currency_summaries: Vec<CurrencySummary> = Currency::ALL
        .into_iter()
        .filter_map(|currency| {
            let (count, initial) = initial_by_currency.get(&currency)?.clone();
            let delta = all_time_delta.get(&currency).cloned().unwrap_or_else(|| zero.clone());
            let total_balance = (&initial + &delta).with_scale(2);
            let monthly_income = monthly_income_map
                .get(&currency)
                .cloned()
                .unwrap_or_else(|| zero.clone())
                .with_scale(2);
            let monthly_expense = monthly_expense_map
                .get(&currency)
                .cloned()
                .unwrap_or_else(|| zero.clone())
                .with_scale(2);
            let monthly_net = (&monthly_income - &monthly_expense).with_scale(2);

            Some(CurrencySummary {
                currency,
                wallets_count: count,
                total_balance,
                monthly_income,
                monthly_expense,
                monthly_net,
            })
        })
        .collect();

    let monthly_budgets = Budget::query()
        .filter(Budget::user_id.eq(user.id) & Budget::month.eq(&selected_month))
        .with(Budget::category)
        .get()
        .await?;

    let category_spends = db::query!(
        "SELECT t.category_id, w.currency, COALESCE(SUM(t.amount), 0) AS spent
         FROM transactions t
         INNER JOIN wallets w ON w.id = t.wallet_id
         WHERE t.user_id = {user.id}
           AND t.kind = 'expense'
           AND t.category_id IS NOT NULL
           AND t.transacted_on >= {month_start}
           AND t.transacted_on < {next_month_start}
         GROUP BY t.category_id, w.currency"
    )
    .select_as::<CategoryCurrencySpend>()
    .await?;

    let mut spent_map: HashMap<(u64, Currency), Decimal> = HashMap::new();
    for row in category_spends {
        spent_map.insert((row.category_id, row.currency), row.spent);
    }

    let hundred = Decimal::from(100);
    let mut budget_summaries: Vec<DashboardBudgetItem> = monthly_budgets
        .into_iter()
        .map(|budget| {
            let amount = budget.amount.with_scale(2);
            let spent = spent_map
                .get(&(budget.category_id, budget.currency))
                .cloned()
                .unwrap_or_else(|| zero.clone())
                .with_scale(2);
            let remaining = (&amount - &spent).with_scale(2);
            let is_over_budget = spent > amount;
            let percentage = if amount > zero {
                ((&spent * &hundred) / &amount)
                    .round(1)
                    .to_string()
                    .parse::<f64>()
                    .unwrap_or(0.0)
            } else {
                0.0
            };

            DashboardBudgetItem {
                id: budget.id,
                category_name: budget.category.name.clone(),
                category_color: budget.category.color.clone(),
                currency: budget.currency,
                amount,
                spent,
                remaining,
                percentage,
                is_over_budget,
            }
        })
        .collect();

    budget_summaries.sort_by(|a, b| {
        b.percentage
            .partial_cmp(&a.percentage)
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let recent_transactions: Vec<RecentTransactionItem> = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .with((Transaction::wallet, Transaction::category))
        .order_by(Transaction::transacted_on.desc())
        .order_by(Transaction::id.desc())
        .limit(6)
        .get()
        .await?
        .into_iter()
        .map(|tx| RecentTransactionItem {
            id: tx.id,
            wallet_name: tx.wallet.name.clone(),
            currency: tx.wallet.currency,
            category_name: tx.category.as_ref().map(|c| c.name.clone()),
            category_color: tx.category.as_ref().map(|c| c.color.clone()),
            kind: tx.kind,
            amount: tx.amount.with_scale(2),
            note: tx.note,
            transacted_on: tx.transacted_on.to_string(),
        })
        .collect();

    Ok(inertia::render(
        "Dashboard",
        props! {
            selectedMonth => selected_month,
            walletsCount => wallets_count,
            categoriesCount => categories_count,
            transactionsCount => transactions_count,
            budgetsCount => budgets_count,
            currencySummaries => currency_summaries,
            budgetSummaries => budget_summaries,
            recentTransactions => recent_transactions,
        },
    ))
}
