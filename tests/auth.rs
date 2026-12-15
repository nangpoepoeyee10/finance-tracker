use app::http::handlers::{dashboard, registrations, sessions};
use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_from_dashboard_to_login(app: Application) -> laravel::Result<()> {
    app.get("/dashboard")
        .await
        .assert_redirect_to(route!(sessions::create)?);

    Ok(())
}

#[laravel::test]
async fn auth_pages_render_for_guests_and_redirect_authenticated_users(app: Application) -> laravel::Result<()> {
    app.get("/login").await.assert_inertia().component("Auth/Login");

    app.get("/register").await.assert_inertia().component("Auth/Register");

    let user = User::factory().create().await?;

    app.get("/login")
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(dashboard::show)?);

    app.get("/register")
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(dashboard::show)?);

    Ok(())
}

#[laravel::test]
async fn users_can_register_and_are_signed_in(app: Application) -> laravel::Result<()> {
    app.post(route!(registrations::store)?)
        .form([
            ("name", "Aung Kyaw"),
            ("email", "Aung.Kyaw@Example.com"),
            ("password", "secret1234"),
            ("password_confirmation", "secret1234"),
        ])
        .await
        .assert_redirect_to(route!(dashboard::show)?)
        .assert_authenticated();

    app.assert_database_has(
        "users",
        json!({
            "name": "Aung Kyaw",
            "email": "aung.kyaw@example.com",
        }),
    )
    .await;

    let user = User::first_where(User::email.eq("aung.kyaw@example.com"))
        .await?
        .expect("registered user exists");

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard")
        .equals("auth.user.email", "aung.kyaw@example.com")
        .missing("auth.user.password")
        .equals("walletsCount", 0);

    Ok(())
}

#[laravel::test]
async fn registration_validates_duplicate_email_and_password_confirmation(app: Application) -> laravel::Result<()> {
    let existing = User::factory().create().await?;

    app.post("/register")
        .from("/register")
        .form([
            ("name", "Duplicate User"),
            ("email", &existing.email),
            ("password", "secret1234"),
            ("password_confirmation", "mismatch999"),
        ])
        .await
        .assert_invalid(&["email", "password"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn users_can_log_in_and_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to(route!(dashboard::show)?)
        .assert_authenticated_as(&user);

    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to(route!(sessions::create)?)
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn login_rejects_wrong_password_and_throttles_repeated_failures(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    for _ in 0..5 {
        app.post("/login")
            .from("/login")
            .form([("email", user.email.as_str()), ("password", "wrong-password")])
            .await
            .assert_invalid(&["email"])
            .assert_guest();
    }

    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_too_many_requests();

    Ok(())
}
