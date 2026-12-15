use std::collections::HashMap;

use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Budget, BudgetPolicy, Category, Currency, TransactionKind, User};

#[laravel::query]
pub struct BudgetFilters {
    pub month: Option<String>,
}

#[laravel::input(fills = Budget)]
#[validate(authenticated)]
pub struct StoreBudget {
    #[validate(required)]
    pub category_id: u64,
    #[validate(required)]
    pub currency: Currency,
    #[validate(required, regex(r"\A\d{4}-(0[1-9]|1[0-2])\z"))]
    pub month: String,
    #[validate(required, decimal(0, 2), min_value(0.01))]
    pub amount: Decimal,
}

#[laravel::input(fills = Budget)]
#[validate(authorize(BudgetPolicy::update, route("budget")))]
pub struct UpdateBudget {
    #[validate(required)]
    pub category_id: u64,
    #[validate(required)]
    pub currency: Currency,
    #[validate(required, regex(r"\A\d{4}-(0[1-9]|1[0-2])\z"))]
    pub month: String,
    #[validate(required, decimal(0, 2), min_value(0.01))]
    pub amount: Decimal,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct BudgetItem {
    id: u64,
    category_id: u64,
    category_name: String,
    category_color: String,
    currency: Currency,
    month: String,
    amount: Decimal,
    spent: Decimal,
    remaining: Decimal,
    percentage: f64,
    is_over_budget: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ExpenseCategoryOption {
    id: u64,
    name: String,
    color: String,
}

#[derive(db::FromRow)]
struct CategoryCurrencySpend {
    category_id: u64,
    currency: Currency,
    spent: Decimal,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<BudgetFilters>,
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

    let budgets = Budget::query()
        .filter(Budget::user_id.eq(user.id) & Budget::month.eq(&selected_month))
        .with(Budget::category)
        .order_by(Budget::currency.asc())
        .order_by(Budget::id.asc())
        .get()
        .await?;

    let spend_rows = db::query!(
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
    for row in spend_rows {
        spent_map.insert((row.category_id, row.currency), row.spent);
    }

    let zero = Decimal::from(0);
    let hundred = Decimal::from(100);

    let items: Vec<BudgetItem> = budgets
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

            BudgetItem {
                id: budget.id,
                category_id: budget.category_id,
                category_name: budget.category.name.clone(),
                category_color: budget.category.color.clone(),
                currency: budget.currency,
                month: budget.month,
                amount,
                spent,
                remaining,
                percentage,
                is_over_budget,
            }
        })
        .collect();

    let expense_categories: Vec<ExpenseCategoryOption> = Category::query()
        .filter(Category::user_id.eq(user.id) & Category::kind.eq(TransactionKind::Expense))
        .order_by(Category::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|c| ExpenseCategoryOption {
            id: c.id,
            name: c.name,
            color: c.color,
        })
        .collect();

    Ok(inertia::render(
        "Budgets/Index",
        props! {
            budgets => items,
            categories => expense_categories,
            currencies => Currency::ALL,
            selectedMonth => selected_month,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreBudget>,
) -> laravel::Result<Redirect> {
    validate_budget_target(user.id, input.category_id, input.currency, &input.month, None).await?;

    let month = input.month.clone();
    create!(Budget { user: &user, ..input }).await?;

    Ok(Redirect::to(format!("/budgets?month={month}")).with("status", "Monthly budget saved."))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut budget: Budget,
    Valid(input): Valid<UpdateBudget>,
) -> laravel::Result<Redirect> {
    validate_budget_target(
        user.id,
        input.category_id,
        input.currency,
        &input.month,
        Some(budget.id),
    )
    .await?;

    let month = input.month.clone();
    update!(budget { ..input }).await?;

    Ok(Redirect::to(format!("/budgets?month={month}")).with("status", "Monthly budget updated."))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, budget: Budget) -> laravel::Result<Redirect> {
    user.authorize(BudgetPolicy::delete, &budget).await?;

    let month = budget.month.clone();
    budget.delete().await?;

    Ok(Redirect::to(format!("/budgets?month={month}")).with("status", "Monthly budget deleted."))
}

async fn validate_budget_target(
    user_id: u64,
    category_id: u64,
    currency: Currency,
    month: &str,
    ignore_id: Option<u64>,
) -> laravel::Result<()> {
    let valid_expense_category = Category::query()
        .filter(
            Category::id.eq(category_id) & Category::user_id.eq(user_id) & Category::kind.eq(TransactionKind::Expense),
        )
        .exists()
        .await?;

    if !valid_expense_category {
        invalid!(category_id => "Please choose one of your expense categories.");
    }

    let mut duplicate_query = Budget::query()
        .filter(Budget::user_id.eq(user_id))
        .filter(Budget::category_id.eq(category_id))
        .filter(Budget::currency.eq(currency))
        .filter(Budget::month.eq(month));

    if let Some(id) = ignore_id {
        duplicate_query = duplicate_query.filter(Budget::id.ne(id));
    }

    if duplicate_query.exists().await? {
        invalid!(category_id => "A budget for this category, currency, and month already exists.");
    }

    Ok(())
}

pub(crate) fn parse_month_range(month_str: &str) -> Option<(Date, Date)> {
    let (year_s, month_s) = month_str.split_once('-')?;
    if year_s.len() != 4 || month_s.len() != 2 {
        return None;
    }
    let year: i16 = year_s.parse().ok()?;
    let month: i8 = month_s.parse().ok()?;
    if !(1..=12).contains(&month) {
        return None;
    }

    let start = Date::new(year, month, 1).ok()?;
    let (next_year, next_month) = if month == 12 {
        (year.checked_add(1)?, 1)
    } else {
        (year, month + 1)
    };
    let end = Date::new(next_year, next_month, 1).ok()?;

    Some((start, end))
}
