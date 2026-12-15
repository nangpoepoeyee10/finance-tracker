use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Budget, Category, Transaction, User, Wallet};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let wallets_count = Wallet::query().filter(Wallet::user_id.eq(user.id)).count().await?;
    let categories_count = Category::query().filter(Category::user_id.eq(user.id)).count().await?;
    let transactions_count = Transaction::query()
        .filter(Transaction::user_id.eq(user.id))
        .count()
        .await?;
    let budgets_count = Budget::query().filter(Budget::user_id.eq(user.id)).count().await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            walletsCount => wallets_count,
            categoriesCount => categories_count,
            transactionsCount => transactions_count,
            budgetsCount => budgets_count,
        },
    ))
}
