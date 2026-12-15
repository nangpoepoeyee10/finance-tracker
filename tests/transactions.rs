use app::http::handlers::{sessions, transactions};
use app::models::{Category, Currency, Transaction, User, Wallet};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;

#[laravel::test]
async fn guests_cannot_access_transactions(app: Application) -> laravel::Result<()> {
    app.get("/transactions")
        .await
        .assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn users_can_create_update_and_delete_transactions(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other_user = User::factory().create().await?;

    let wallet = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .name("Cash Wallet")
        .await?;
    let other_wallet = Wallet::factory().for_(Wallet::user, &other_user).create().await?;

    let food = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Food")
        .await?;
    let salary = Category::factory()
        .income()
        .for_(Category::user, &user)
        .create()
        .name("Salary")
        .await?;

    // Rejects another user's wallet...
    app.post("/transactions")
        .acting_as(&user)
        .from("/transactions")
        .form([
            ("wallet_id", other_wallet.id.to_string().as_str()),
            ("category_id", food.id.to_string().as_str()),
            ("kind", "expense"),
            ("amount", "15000"),
            ("transacted_on", "2026-12-10"),
        ])
        .await
        .assert_invalid(&["wallet_id"]);

    // Rejects mismatched category kind (expense transaction with income category)...
    app.post("/transactions")
        .acting_as(&user)
        .from("/transactions")
        .form([
            ("wallet_id", wallet.id.to_string().as_str()),
            ("category_id", salary.id.to_string().as_str()),
            ("kind", "expense"),
            ("amount", "15000"),
            ("transacted_on", "2026-12-10"),
        ])
        .await
        .assert_invalid(&["category_id"]);

    // Creates a valid transaction...
    app.post("/transactions")
        .acting_as(&user)
        .form([
            ("wallet_id", wallet.id.to_string().as_str()),
            ("category_id", food.id.to_string().as_str()),
            ("kind", "expense"),
            ("amount", "12500.50"),
            ("note", "Mohinga breakfast"),
            ("transacted_on", "2026-12-10"),
        ])
        .await
        .assert_redirect_to(route!(transactions::index)?);

    let tx = Transaction::first_where(Transaction::user_id.eq(user.id))
        .await?
        .expect("transaction created");

    assert_eq!(tx.amount, "12500.50".parse::<Decimal>()?);
    assert_eq!(tx.note.as_deref(), Some("Mohinga breakfast"));

    app.put(route!(transactions::update, &tx)?)
        .acting_as(&user)
        .form([
            ("wallet_id", wallet.id.to_string().as_str()),
            ("category_id", ""),
            ("kind", "expense"),
            ("amount", "14000"),
            ("note", "Breakfast & coffee"),
            ("transacted_on", "2026-12-11"),
        ])
        .await
        .assert_redirect_to(route!(transactions::index)?);

    let updated = Transaction::find_or_fail(tx.id).await?;
    assert_eq!(updated.category_id, None);
    assert_eq!(updated.amount, "14000.00".parse::<Decimal>()?);

    app.delete(route!(transactions::destroy, &tx)?)
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(transactions::index)?);

    app.assert_model_missing(&tx).await;

    Ok(())
}

#[laravel::test]
async fn transactions_support_query_filtering(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    let mmk_wallet = Wallet::factory()
        .currency(Currency::Mmk)
        .for_(Wallet::user, &user)
        .create()
        .await?;
    let usd_wallet = Wallet::factory()
        .currency(Currency::Usd)
        .for_(Wallet::user, &user)
        .create()
        .await?;

    let food = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .await?;
    let salary = Category::factory()
        .income()
        .for_(Category::user, &user)
        .create()
        .await?;

    Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &mmk_wallet)
        .for_(Transaction::category, &food)
        .create()
        .note("Shan noodles lunch")
        .transacted_on("2026-12-05".parse::<Date>()?)
        .await?;

    Transaction::factory()
        .income()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &usd_wallet)
        .for_(Transaction::category, &salary)
        .create()
        .note("December freelance payout")
        .transacted_on("2026-12-15".parse::<Date>()?)
        .await?;

    Transaction::factory()
        .recycle(&stranger)
        .create()
        .note("Shan noodles stranger")
        .transacted_on("2026-12-05".parse::<Date>()?)
        .await?;

    app.get("/transactions?kind=income")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Transactions/Index")
        .has_count("transactions.data", 1)
        .equals("transactions.data.0.note", "December freelance payout");

    app.get("/transactions?search=noodles&from=2026-12-01&to=2026-12-10")
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("transactions.data", 1)
        .equals("transactions.data.0.note", "Shan noodles lunch");

    app.get(format!("/transactions?wallet_id={}", usd_wallet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("transactions.data", 1)
        .equals("transactions.data.0.currency", "USD");

    Ok(())
}

#[laravel::test]
async fn users_cannot_update_or_delete_another_users_transaction(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    let intruder_wallet = Wallet::factory().for_(Wallet::user, &intruder).create().await?;
    let tx = Transaction::factory().recycle(&owner).create().await?;

    app.put(route!(transactions::update, &tx)?)
        .acting_as(&intruder)
        .form([
            ("wallet_id", intruder_wallet.id.to_string().as_str()),
            ("kind", "expense"),
            ("amount", "100"),
            ("transacted_on", "2026-12-10"),
        ])
        .await
        .assert_not_found();

    app.delete(route!(transactions::destroy, &tx)?)
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.assert_model_exists(&tx).await;

    Ok(())
}
