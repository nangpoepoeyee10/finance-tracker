use app::models::{
    Budget, BudgetPolicy, Category, CategoryPolicy, Currency, Transaction, TransactionKind, TransactionPolicy, User,
    Wallet, WalletPolicy,
};
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn finance_models_and_relationships_persist_cleanly(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let wallet = Wallet::factory()
        .currency(Currency::Usd)
        .for_(Wallet::user, &user)
        .create()
        .name("USD Savings")
        .initial_balance("1250.50".parse::<Decimal>()?)
        .await?;

    let category = Category::factory()
        .expense()
        .for_(Category::user, &user)
        .create()
        .name("Food & Dining")
        .await?;

    let transaction = Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &wallet)
        .for_(Transaction::category, &category)
        .create()
        .amount("45.25".parse::<Decimal>()?)
        .await?;

    let budget = Budget::factory()
        .currency(Currency::Usd)
        .for_month("2026-12")
        .for_(Budget::user, &user)
        .for_(Budget::category, &category)
        .create()
        .amount("400.00".parse::<Decimal>()?)
        .await?;

    let loaded = Transaction::query()
        .with((Transaction::wallet, Transaction::category))
        .find_or_fail(transaction.id)
        .await?;

    assert_eq!(loaded.wallet.currency, Currency::Usd);
    assert_eq!(loaded.kind, TransactionKind::Expense);
    assert_eq!(loaded.category.as_ref().map(|c| c.name.as_str()), Some("Food & Dining"));

    app.assert_database_has(
        "budgets",
        json!({
            "id": budget.id,
            "user_id": user.id,
            "category_id": category.id,
            "currency": "USD",
            "month": "2026-12",
        }),
    )
    .await;

    category.delete().await?;

    let reloaded = Transaction::find_or_fail(transaction.id).await?;
    assert_eq!(reloaded.category_id, None);
    assert_eq!(reloaded.amount, "45.25".parse::<Decimal>()?);

    Ok(())
}

#[laravel::test]
async fn policies_isolate_records_per_owner(_app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    let wallet = Wallet::factory().for_(Wallet::user, &owner).create().await?;
    let category = Category::factory().for_(Category::user, &owner).create().await?;
    let transaction = Transaction::factory()
        .recycle(&owner)
        .for_(Transaction::wallet, &wallet)
        .for_(Transaction::category, &category)
        .create()
        .await?;
    let budget = Budget::factory()
        .for_(Budget::user, &owner)
        .for_(Budget::category, &category)
        .create()
        .await?;

    assert!(owner.can(WalletPolicy::update, &wallet).await?);
    assert!(owner.can(CategoryPolicy::delete, &category).await?);
    assert!(owner.can(TransactionPolicy::view, &transaction).await?);
    assert!(owner.can(BudgetPolicy::update, &budget).await?);

    assert!(!stranger.can(WalletPolicy::view, &wallet).await?);
    assert!(!stranger.can(WalletPolicy::update, &wallet).await?);
    assert!(!stranger.can(CategoryPolicy::delete, &category).await?);
    assert!(!stranger.can(TransactionPolicy::delete, &transaction).await?);
    assert!(!stranger.can(BudgetPolicy::view, &budget).await?);

    Ok(())
}
