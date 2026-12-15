use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Transaction, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize, Enum)]
#[serde(rename_all = "UPPERCASE")]
pub enum Currency {
    Mmk,
    Usd,
    Thb,
    Sgd,
    Eur,
}

impl Currency {
    pub const ALL: [Self; 5] = [Self::Mmk, Self::Usd, Self::Thb, Self::Sgd, Self::Eur];

    pub fn code(self) -> &'static str {
        match self {
            Self::Mmk => "MMK",
            Self::Usd => "USD",
            Self::Thb => "THB",
            Self::Sgd => "SGD",
            Self::Eur => "EUR",
        }
    }
}

#[model]
pub struct Wallet {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub currency: Currency,
    #[default]
    pub initial_balance: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub transactions: HasMany<Transaction>,
}

pub struct WalletPolicy;

#[policy]
impl WalletPolicy {
    pub fn view(user: &User, wallet: &Wallet) -> Access {
        Self::allow_owner(user, wallet)
    }

    pub fn update(user: &User, wallet: &Wallet) -> Access {
        Self::allow_owner(user, wallet)
    }

    pub fn delete(user: &User, wallet: &Wallet) -> Access {
        Self::allow_owner(user, wallet)
    }
}

impl WalletPolicy {
    fn allow_owner(user: &User, wallet: &Wallet) -> Access {
        if user.id == wallet.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Wallet)]
pub struct WalletFactory;

impl WalletFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Wallet> {
        create!(Wallet {
            user: User::factory(),
            name: format!("{} Wallet", fake.word()),
            currency: Currency::Mmk,
            initial_balance: fake.decimal(10_000..=500_000, 2),
        })
    }

    pub fn currency(self, currency: Currency) -> Self {
        self.state(move |wallet, _| wallet.currency(currency))
    }
}
