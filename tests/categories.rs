use app::http::handlers::{categories, sessions};
use app::models::{Category, Transaction, TransactionKind, User, Wallet};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_access_categories(app: Application) -> laravel::Result<()> {
    app.get("/categories")
        .await
        .assert_redirect_to(route!(sessions::create)?);

    app.post("/categories")
        .form([("name", "Food"), ("kind", "expense"), ("color", "#10b981")])
        .await
        .assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn users_can_create_update_and_delete_categories(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let wallet = Wallet::factory().for_(Wallet::user, &user).create().await?;

    app.post("/categories")
        .acting_as(&user)
        .form([("name", "Food & Dining"), ("kind", "expense"), ("color", "#10b981")])
        .await
        .assert_redirect_to(route!(categories::index)?);

    let category = Category::first_where(Category::user_id.eq(user.id) & Category::name.eq("Food & Dining"))
        .await?
        .expect("category created");

    let transaction = Transaction::factory()
        .expense()
        .for_(Transaction::user, &user)
        .for_(Transaction::wallet, &wallet)
        .for_(Transaction::category, &category)
        .create()
        .await?;

    app.get("/categories")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Categories/Index")
        .has_count("categories", 1)
        .equals("categories.0.name", "Food & Dining")
        .equals("categories.0.transactionsCount", 1);

    app.put(route!(categories::update, &category)?)
        .acting_as(&user)
        .form([
            ("name", "Groceries & Dining"),
            ("kind", "expense"),
            ("color", "#f59e0b"),
        ])
        .await
        .assert_redirect_to(route!(categories::index)?);

    app.assert_database_has(
        "categories",
        json!({
            "id": category.id,
            "name": "Groceries & Dining",
            "color": "#f59e0b",
        }),
    )
    .await;

    app.delete(route!(categories::destroy, &category)?)
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(categories::index)?);

    app.assert_model_missing(&category).await;

    let preserved_tx = Transaction::find_or_fail(transaction.id).await?;
    assert_eq!(preserved_tx.category_id, None);

    Ok(())
}

#[laravel::test]
async fn categories_validate_hex_color_and_per_user_duplicate_names(app: Application) -> laravel::Result<()> {
    let user_a = User::factory().create().await?;
    let user_b = User::factory().create().await?;

    Category::factory()
        .expense()
        .for_(Category::user, &user_a)
        .create()
        .name("Transport")
        .await?;

    app.post("/categories")
        .acting_as(&user_a)
        .from("/categories")
        .form([("name", "Transport"), ("kind", "expense"), ("color", "not-a-hex")])
        .await
        .assert_invalid(&["color"]);

    app.post("/categories")
        .acting_as(&user_a)
        .from("/categories")
        .form([("name", "Transport"), ("kind", "expense"), ("color", "#6366f1")])
        .await
        .assert_invalid(&["name"]);

    app.post("/categories")
        .acting_as(&user_b)
        .form([("name", "Transport"), ("kind", "expense"), ("color", "#6366f1")])
        .await
        .assert_redirect_to(route!(categories::index)?);

    assert!(
        Category::query()
            .filter(
                Category::user_id.eq(user_b.id)
                    & Category::kind.eq(TransactionKind::Expense)
                    & Category::name.eq("Transport")
            )
            .exists()
            .await?
    );

    Ok(())
}

#[laravel::test]
async fn users_cannot_update_or_delete_another_users_category(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    let category = Category::factory()
        .income()
        .for_(Category::user, &owner)
        .create()
        .name("Owner Salary")
        .await?;

    app.put(route!(categories::update, &category)?)
        .acting_as(&intruder)
        .form([("name", "Stolen"), ("kind", "income"), ("color", "#ef4444")])
        .await
        .assert_not_found();

    app.delete(route!(categories::destroy, &category)?)
        .acting_as(&intruder)
        .await
        .assert_not_found();

    let reloaded = Category::find_or_fail(category.id).await?;
    assert_eq!(reloaded.name, "Owner Salary");

    Ok(())
}
