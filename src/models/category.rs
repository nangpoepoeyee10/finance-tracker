use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Budget, Transaction, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum TransactionKind {
    Income,
    Expense,
}

#[model]
pub struct Category {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub kind: TransactionKind,
    #[default]
    pub color: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub transactions: HasMany<Transaction>,
    #[has_many]
    pub budgets: HasMany<Budget>,
}

pub struct CategoryPolicy;

#[policy]
impl CategoryPolicy {
    pub fn view(user: &User, category: &Category) -> Access {
        Self::allow_owner(user, category)
    }

    pub fn update(user: &User, category: &Category) -> Access {
        Self::allow_owner(user, category)
    }

    pub fn delete(user: &User, category: &Category) -> Access {
        Self::allow_owner(user, category)
    }
}

impl CategoryPolicy {
    fn allow_owner(user: &User, category: &Category) -> Access {
        if user.id == category.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        create!(Category {
            user: User::factory(),
            name: fake.unique().word(),
            kind: TransactionKind::Expense,
            color: "#6366f1",
        })
    }

    pub fn income(self) -> Self {
        self.state(|category, _| category.kind(TransactionKind::Income))
    }

    pub fn expense(self) -> Self {
        self.state(|category, _| category.kind(TransactionKind::Expense))
    }
}
