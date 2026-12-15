use app::http::handlers::sessions;
use app::models::{Category, Currency, Transaction, User, Wallet};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;

#[laravel::test]
async fn guests_cannot_export_transactions_csv(app: Application) -> laravel::Result<()> {
    app.get("/transactions/export")
        .await
        .assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn users_can_export_filtered_transactions_as_safe_utf8_csv(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    let wallet = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .name("KBZPay, Main")
        .await?;

    let food = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Food & Dining")
        .await?;
    let salary = Category::factory()
        .income()
        .for_(Category::user, &user)
        .create()
        .name("Salary")
        .await?;

    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &wallet)
        .for_(Transaction::category, &food)
        .create()
        .amount("12500.50".parse::<Decimal>()?)
        .note("မနက်စာ \"မုန့်ဟင်းခါး\", လက်ဖက်ရည်")
        .transacted_on("2026-12-08".parse::<Date>()?)
        .await?;

    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &wallet)
        .create()
        .category_id(None::<u64>)
        .amount("5000.00".parse::<Decimal>()?)
        .note("=SUM(1+1)")
        .transacted_on("2026-12-09".parse::<Date>()?)
        .await?;

    // Income row -> excluded when filtering kind=expense...
    Transaction::factory()
        .income()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &wallet)
        .for_(Transaction::category, &salary)
        .create()
        .amount("900000.00".parse::<Decimal>()?)
        .note("December Salary")
        .transacted_on("2026-12-01".parse::<Date>()?)
        .await?;

    // Stranger row -> never exported...
    Transaction::factory()
        .expense()
        .recycle(&stranger)
        .create()
        .note("Stranger Secret Expense")
        .transacted_on("2026-12-08".parse::<Date>()?)
        .await?;

    let response = app
        .get("/transactions/export?kind=expense&from=2026-12-01&to=2026-12-31")
        .acting_as(&user)
        .await;

    response
        .assert_ok()
        .assert_download("transactions-2026-12-01-to-2026-12-31.csv")
        .assert_header_contains("content-type", "text/csv");

    let body = response.text();
    assert!(body.starts_with("\u{FEFF}Date,Type,Wallet,Currency,Category,Amount,Note\n"));
    assert!(
        body.contains(
            "2026-12-08,expense,\"KBZPay, Main\",MMK,Food & Dining,12500.50,\"မနက်စာ \"\"မုန့်ဟင်းခါး\"\", လက်ဖက်ရည်\""
        )
    );
    assert!(body.contains("2026-12-09,expense,\"KBZPay, Main\",MMK,Uncategorized,5000.00,'=SUM(1+1)"));
    assert!(!body.contains("December Salary"));
    assert!(!body.contains("Stranger Secret Expense"));

    Ok(())
}
