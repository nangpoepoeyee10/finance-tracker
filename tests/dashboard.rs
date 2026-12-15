use app::models::{Budget, Category, Currency, Transaction, User, Wallet};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;

#[laravel::test]
async fn dashboard_aggregates_balances_monthly_cashflow_and_budgets_per_currency(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    let cash_mmk = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .name("Cash MMK")
        .initial_balance("100000.00".parse::<Decimal>()?)
        .await?;
    let kbz_mmk = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .name("KBZPay")
        .initial_balance("50000.00".parse::<Decimal>()?)
        .await?;
    let savings_usd = Wallet::factory()
        .currency(Currency::Usd)
        .for_(Wallet::user, &user)
        .create()
        .name("USD Savings")
        .initial_balance("500.00".parse::<Decimal>()?)
        .await?;

    let salary = Category::factory()
        .income()
        .for_(Category::user, &user)
        .create()
        .name("Salary")
        .await?;
    let food = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Food")
        .await?;

    // Historical November MMK expense -> reduces all-time totalBalance, excluded from December monthlyExpense
    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &cash_mmk)
        .for_(Transaction::category, &food)
        .create()
        .amount("20000.00".parse::<Decimal>()?)
        .transacted_on("2026-11-25".parse::<Date>()?)
        .await?;

    // December MMK income (+300,000) & expense (-80,000)
    // All-time MMK balance = (100,000 + 50,000) - 20,000 + 300,000 - 80,000 = 350,000.00
    Transaction::factory()
        .income()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &kbz_mmk)
        .for_(Transaction::category, &salary)
        .create()
        .amount("300000.00".parse::<Decimal>()?)
        .transacted_on("2026-12-01".parse::<Date>()?)
        .await?;

    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &cash_mmk)
        .for_(Transaction::category, &food)
        .create()
        .amount("80000.00".parse::<Decimal>()?)
        .transacted_on("2026-12-10".parse::<Date>()?)
        .await?;

    // December USD expense (-40.00) -> all-time USD balance = 460.00, monthlyNet = -40.00
    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &savings_usd)
        .for_(Transaction::category, &food)
        .create()
        .amount("40.00".parse::<Decimal>()?)
        .transacted_on("2026-12-12".parse::<Date>()?)
        .await?;

    Budget::factory()
        .currency(Currency::Mmk)
        .for_month("2026-12")
        .for_(Budget::user, &user)
        .for_(Budget::category, &food)
        .create()
        .amount("100000.00".parse::<Decimal>()?)
        .await?;

    // Stranger data must never leak into user's dashboard...
    Transaction::factory().recycle(&stranger).create().await?;

    app.get("/dashboard?month=2026-12")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("selectedMonth", "2026-12")
        .equals("walletsCount", 3)
        .equals("categoriesCount", 2)
        .equals("transactionsCount", 4)
        .equals("budgetsCount", 1)
        .has_count("currencySummaries", 2)
        .equals("currencySummaries.0.currency", "MMK")
        .equals("currencySummaries.0.walletsCount", 2)
        .equals("currencySummaries.0.totalBalance", "350000.00")
        .equals("currencySummaries.0.monthlyIncome", "300000.00")
        .equals("currencySummaries.0.monthlyExpense", "80000.00")
        .equals("currencySummaries.0.monthlyNet", "220000.00")
        .equals("currencySummaries.1.currency", "USD")
        .equals("currencySummaries.1.walletsCount", 1)
        .equals("currencySummaries.1.totalBalance", "460.00")
        .equals("currencySummaries.1.monthlyIncome", "0.00")
        .equals("currencySummaries.1.monthlyExpense", "40.00")
        .equals("currencySummaries.1.monthlyNet", "-40.00")
        .has_count("budgetSummaries", 1)
        .equals("budgetSummaries.0.percentage", 80.0)
        .has_count("recentTransactions", 4);

    Ok(())
}
