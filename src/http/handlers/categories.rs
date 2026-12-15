use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Category, CategoryPolicy, TransactionKind, User};

#[laravel::input(fills = Category)]
#[validate(authenticated)]
pub struct StoreCategory {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required)]
    pub kind: TransactionKind,
    #[validate(required, hex_color)]
    pub color: String,
}

#[laravel::input(fills = Category)]
#[validate(authorize(CategoryPolicy::update, route("category")))]
pub struct UpdateCategory {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required)]
    pub kind: TransactionKind,
    #[validate(required, hex_color)]
    pub color: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CategoryItem {
    id: u64,
    name: String,
    kind: TransactionKind,
    color: String,
    transactions_count: u64,
    budgets_count: u64,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let categories = Category::query()
        .filter(Category::user_id.eq(user.id))
        .with_count((Category::transactions, Category::budgets))
        .order_by(Category::kind.asc())
        .order_by(Category::name.asc())
        .get()
        .await?;

    let items: Vec<CategoryItem> = categories
        .into_iter()
        .map(|category| {
            let transactions_count = category.transactions.count();
            let budgets_count = category.budgets.count();

            CategoryItem {
                id: category.id,
                name: category.name,
                kind: category.kind,
                color: category.color,
                transactions_count,
                budgets_count,
            }
        })
        .collect();

    Ok(inertia::render(
        "Categories/Index",
        props! {
            categories => items,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreCategory>,
) -> laravel::Result<Redirect> {
    ensure_unique_name(user.id, input.kind, &input.name, None).await?;

    create!(Category { user: &user, ..input }).await?;

    Ok(redirect!(index).with("status", "Category created."))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut category: Category,
    Valid(input): Valid<UpdateCategory>,
) -> laravel::Result<Redirect> {
    ensure_unique_name(user.id, input.kind, &input.name, Some(category.id)).await?;

    update!(category { ..input }).await?;

    Ok(redirect!(index).with("status", "Category updated."))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, category: Category) -> laravel::Result<Redirect> {
    user.authorize(CategoryPolicy::delete, &category).await?;

    category.delete().await?;

    Ok(redirect!(index).with("status", "Category deleted."))
}

async fn ensure_unique_name(
    user_id: u64,
    kind: TransactionKind,
    name: &str,
    ignore_id: Option<u64>,
) -> laravel::Result<()> {
    let mut query = Category::query()
        .filter(Category::user_id.eq(user_id))
        .filter(Category::kind.eq(kind))
        .filter(Category::name.eq(name));

    if let Some(id) = ignore_id {
        query = query.filter(Category::id.ne(id));
    }

    if query.exists().await? {
        invalid!(name => "You already have a category with this name.");
    }

    Ok(())
}
