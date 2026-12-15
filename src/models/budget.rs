use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{Category, Currency, User};

#[model]
pub struct Budget {
    pub id: u64,
    pub user_id: u64,
    pub category_id: u64,
    pub currency: Currency,
    pub month: String,
    pub amount: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub category: BelongsTo<Category>,
}

pub struct BudgetPolicy;

#[policy]
impl BudgetPolicy {
    pub fn view(user: &User, budget: &Budget) -> Access {
        Self::allow_owner(user, budget)
    }

    pub fn update(user: &User, budget: &Budget) -> Access {
        Self::allow_owner(user, budget)
    }

    pub fn delete(user: &User, budget: &Budget) -> Access {
        Self::allow_owner(user, budget)
    }
}

impl BudgetPolicy {
    fn allow_owner(user: &User, budget: &Budget) -> Access {
        if user.id == budget.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Budget)]
pub struct BudgetFactory;

impl BudgetFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Budget> {
        create!(Budget {
            user: User::factory(),
            category: Category::factory(),
            currency: Currency::Mmk,
            month: laravel::now().format("%Y-%m"),
            amount: fake.decimal(50_000..=500_000, 2),
        })
    }

    pub fn currency(self, currency: Currency) -> Self {
        self.state(move |budget, _| budget.currency(currency))
    }

    pub fn for_month(self, month: impl Into<String>) -> Self {
        let month = month.into();
        self.state(move |budget, _| budget.month(&month))
    }
}
