use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;
use laravel::time::civil::Date;

use crate::models::{Category, TransactionKind, User, Wallet};

#[model]
pub struct Transaction {
    pub id: u64,
    pub user_id: u64,
    pub wallet_id: u64,
    pub category_id: Option<u64>,
    pub kind: TransactionKind,
    pub amount: Decimal,
    pub note: Option<String>,
    pub transacted_on: Date,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub wallet: BelongsTo<Wallet>,
    #[belongs_to]
    pub category: BelongsTo<Option<Category>>,
}

pub struct TransactionPolicy;

#[policy]
impl TransactionPolicy {
    pub fn view(user: &User, transaction: &Transaction) -> Access {
        Self::allow_owner(user, transaction)
    }

    pub fn update(user: &User, transaction: &Transaction) -> Access {
        Self::allow_owner(user, transaction)
    }

    pub fn delete(user: &User, transaction: &Transaction) -> Access {
        Self::allow_owner(user, transaction)
    }
}

impl TransactionPolicy {
    fn allow_owner(user: &User, transaction: &Transaction) -> Access {
        if user.id == transaction.user_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Transaction)]
pub struct TransactionFactory;

impl TransactionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Transaction> {
        create!(Transaction {
            user: User::factory(),
            wallet: Wallet::factory(),
            category: Category::factory(),
            kind: TransactionKind::Expense,
            amount: fake.decimal(1_000..=100_000, 2),
            note: fake.sentence(),
            transacted_on: laravel::time::today(),
        })
    }

    pub fn income(self) -> Self {
        self.state(|transaction, _| transaction.kind(TransactionKind::Income))
    }

    pub fn expense(self) -> Self {
        self.state(|transaction, _| transaction.kind(TransactionKind::Expense))
    }
}
