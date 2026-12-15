use app::http::handlers::{budgets, sessions};
use app::models::{Budget, Category, Currency, Transaction, User, Wallet};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;

#[laravel::test]
async fn guests_cannot_access_budgets(app: Application) -> laravel::Result<()> {
    app.get("/budgets").await.assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn budgets_calculate_spent_remaining_percentage_and_over_budget_per_currency(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let cash_mmk = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .await?;
    let kbz_mmk = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .await?;
    let card_usd = Wallet::factory()
        .currency(Currency::Usd)
        .for_(Wallet::user, &user)
        .create()
        .await?;

    let food = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Food & Dining")
        .await?;

    Budget::factory()
        .currency(Currency::Mmk)
        .for_month("2026-12")
        .for_(Budget::user, &user)
        .for_(Budget::category, &food)
        .create()
        .amount("100000.00".parse::<Decimal>()?)
        .await?;

    Budget::factory()
        .currency(Currency::Usd)
        .for_month("2026-12")
        .for_(Budget::user, &user)
        .for_(Budget::category, &food)
        .create()
        .amount("100.00".parse::<Decimal>()?)
        .await?;

    // Two MMK wallets spending in December 2026 -> 30,000 + 45,000 = 75,000 (75.0%)
    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &cash_mmk)
        .for_(Transaction::category, &food)
        .create()
        .amount("30000.00".parse::<Decimal>()?)
        .transacted_on("2026-12-03".parse::<Date>()?)
        .await?;

    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &kbz_mmk)
        .for_(Transaction::category, &food)
        .create()
        .amount("45000.00".parse::<Decimal>()?)
        .transacted_on("2026-12-20".parse::<Date>()?)
        .await?;

    // Previous month MMK expense -> excluded from 2026-12
    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &cash_mmk)
        .for_(Transaction::category, &food)
        .create()
        .amount("99999.00".parse::<Decimal>()?)
        .transacted_on("2026-11-30".parse::<Date>()?)
        .await?;

    // USD expense exceeding USD budget -> 125.00 of 100.00 (125.0%, over budget)
    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &card_usd)
        .for_(Transaction::category, &food)
        .create()
        .amount("125.00".parse::<Decimal>()?)
        .transacted_on("2026-12-12".parse::<Date>()?)
        .await?;

    app.get("/budgets?month=2026-12")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Budgets/Index")
        .equals("selectedMonth", "2026-12")
        .has_count("budgets", 2)
        .equals("budgets.0.currency", "MMK")
        .equals("budgets.0.spent", "75000.00")
        .equals("budgets.0.remaining", "25000.00")
        .equals("budgets.0.percentage", 75.0)
        .equals("budgets.0.isOverBudget", false)
        .equals("budgets.1.currency", "USD")
        .equals("budgets.1.spent", "125.00")
        .equals("budgets.1.remaining", "-25.00")
        .equals("budgets.1.percentage", 125.0)
        .equals("budgets.1.isOverBudget", true);

    Ok(())
}

#[laravel::test]
async fn users_can_create_update_and_delete_budgets_with_validation(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let transport = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Transport")
        .await?;
    let salary = Category::factory()
        .income()
        .for_(Category::user, &user)
        .create()
        .name("Salary")
        .await?;

    // Income categories cannot have spending budgets...
    app.post("/budgets")
        .acting_as(&user)
        .from("/budgets")
        .form([
            ("category_id", salary.id.to_string().as_str()),
            ("currency", "MMK"),
            ("month", "2026-12"),
            ("amount", "200000"),
        ])
        .await
        .assert_invalid(&["category_id"]);

    app.post("/budgets")
        .acting_as(&user)
        .form([
            ("category_id", transport.id.to_string().as_str()),
            ("currency", "MMK"),
            ("month", "2026-12"),
            ("amount", "150000"),
        ])
        .await
        .assert_redirect_contains("/budgets?month=2026-12");

    // Duplicate (category, currency, month) rejected...
    app.post("/budgets")
        .acting_as(&user)
        .from("/budgets")
        .form([
            ("category_id", transport.id.to_string().as_str()),
            ("currency", "MMK"),
            ("month", "2026-12"),
            ("amount", "180000"),
        ])
        .await
        .assert_invalid(&["category_id"]);

    let budget = Budget::first_where(Budget::user_id.eq(user.id))
        .await?
        .expect("budget created");

    app.put(route!(budgets::update, &budget)?)
        .acting_as(&user)
        .form([
            ("category_id", transport.id.to_string().as_str()),
            ("currency", "MMK"),
            ("month", "2026-12"),
            ("amount", "200000"),
        ])
        .await
        .assert_redirect_contains("/budgets?month=2026-12");

    let updated = Budget::find_or_fail(budget.id).await?;
    assert_eq!(updated.amount, "200000.00".parse::<Decimal>()?);

    app.delete(route!(budgets::destroy, &budget)?)
        .acting_as(&user)
        .await
        .assert_redirect_contains("/budgets?month=2026-12");

    app.assert_model_missing(&budget).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_update_or_delete_another_users_budget(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    let owner_category = Category::factory()
        .expense()
        .for_(Category::user, &owner)
        .create()
        .await?;
    let intruder_category = Category::factory()
        .expense()
        .for_(Category::user, &intruder)
        .create()
        .await?;
    let budget = Budget::factory()
        .for_(Budget::user, &owner)
        .for_(Budget::category, &owner_category)
        .create()
        .await?;

    app.put(route!(budgets::update, &budget)?)
        .acting_as(&intruder)
        .form([
            ("category_id", intruder_category.id.to_string().as_str()),
            ("currency", "MMK"),
            ("month", "2026-12"),
            ("amount", "50000"),
        ])
        .await
        .assert_not_found();

    app.delete(route!(budgets::destroy, &budget)?)
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.assert_model_exists(&budget).await;

    Ok(())
}
