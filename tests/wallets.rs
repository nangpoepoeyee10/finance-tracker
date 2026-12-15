use app::http::handlers::{sessions, wallets};
use app::models::{Currency, Transaction, User, Wallet};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_access_wallets(app: Application) -> laravel::Result<()> {
    app.get("/wallets").await.assert_redirect_to(route!(sessions::create)?);

    app.post("/wallets")
        .form([("name", "Cash"), ("currency", "MMK"), ("initial_balance", "10000")])
        .await
        .assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn users_see_only_their_wallets_with_computed_balances(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other_user = User::factory().create().await?;

    let wallet = Wallet::factory()
        .currency(Currency::Usd)
        .for_(Wallet::user, &user)
        .create()
        .name("USD Account")
        .initial_balance("1000.00".parse::<Decimal>()?)
        .await?;

    Transaction::factory()
        .income()
        .recycle(&user)
        .for_(Transaction::wallet, &wallet)
        .create()
        .amount("250.50".parse::<Decimal>()?)
        .await?;

    Transaction::factory()
        .expense()
        .recycle(&user)
        .for_(Transaction::wallet, &wallet)
        .create()
        .amount("100.25".parse::<Decimal>()?)
        .await?;

    Wallet::factory()
        .for_(Wallet::user, &other_user)
        .create()
        .name("Other Secret Wallet")
        .await?;

    app.get("/wallets")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Wallets/Index")
        .has_count("wallets", 1)
        .equals("wallets.0.name", "USD Account")
        .equals("wallets.0.currency", "USD")
        .equals("wallets.0.initialBalance", "1000.00")
        .equals("wallets.0.currentBalance", "1150.25")
        .equals("wallets.0.transactionsCount", 2);

    Ok(())
}

#[laravel::test]
async fn users_can_create_update_and_delete_their_wallets(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/wallets")
        .acting_as(&user)
        .from("/wallets")
        .form([
            ("name", "Invalid Wallet"),
            ("currency", "MMK"),
            ("initial_balance", "-500"),
        ])
        .await
        .assert_invalid(&["initial_balance"]);

    app.post("/wallets")
        .acting_as(&user)
        .form([("name", "KBZPay"), ("currency", "MMK"), ("initial_balance", "150000")])
        .await
        .assert_redirect_to(route!(wallets::index)?);

    let wallet = Wallet::first_where(Wallet::user_id.eq(user.id) & Wallet::name.eq("KBZPay"))
        .await?
        .expect("wallet was created");

    app.put(route!(wallets::update, &wallet)?)
        .acting_as(&user)
        .form([
            ("name", "KBZPay Main"),
            ("currency", "THB"),
            ("initial_balance", "5000.50"),
        ])
        .await
        .assert_redirect_to(route!(wallets::index)?);

    app.assert_database_has(
        "wallets",
        json!({
            "id": wallet.id,
            "user_id": user.id,
            "name": "KBZPay Main",
            "currency": "THB",
        }),
    )
    .await;

    app.delete(route!(wallets::destroy, &wallet)?)
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(wallets::index)?);

    app.assert_model_missing(&wallet).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_update_or_delete_another_users_wallet(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    let wallet = Wallet::factory()
        .for_(Wallet::user, &owner)
        .create()
        .name("Owner Vault")
        .await?;

    app.put(route!(wallets::update, &wallet)?)
        .acting_as(&intruder)
        .form([("name", "Hijacked"), ("currency", "USD"), ("initial_balance", "0")])
        .await
        .assert_not_found();

    app.delete(route!(wallets::destroy, &wallet)?)
        .acting_as(&intruder)
        .await
        .assert_not_found();

    let reloaded = Wallet::find_or_fail(wallet.id).await?;
    assert_eq!(reloaded.name, "Owner Vault");

    Ok(())
}
