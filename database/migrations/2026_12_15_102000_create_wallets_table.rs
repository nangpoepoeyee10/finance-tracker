use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("wallets", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name").length(120);
            table.string("currency").length(10);
            table.decimal("initial_balance", 15, 2).default(0);
            table.timestamps();

            table.index(["user_id", "currency"]);
        })
        .await
}
