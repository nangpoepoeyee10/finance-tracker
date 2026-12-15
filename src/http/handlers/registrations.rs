use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page};
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

pub async fn create() -> Page {
    inertia::render("Auth/Register", ())
}

pub async fn store(auth: Auth<User>, Valid(input): Valid<RegisterInput>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &input.name,
        email: &input.email,
        password: &input.password,
    })
    .await?;

    auth.login(&user).await?;

    Ok(redirect!(dashboard::show))
}
