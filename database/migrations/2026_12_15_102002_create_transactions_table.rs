use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("transactions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("wallet_id").constrained().cascade_on_delete();
            table
                .foreign_id("category_id")
                .nullable()
                .constrained()
                .null_on_delete();
            table.string("kind").length(20);
            table.decimal("amount", 15, 2);
            table.string("note").nullable();
            table.date("transacted_on");
            table.timestamps();

            table.index(["user_id", "transacted_on"]);
            table.index(["wallet_id", "transacted_on"]);
            table.index(["category_id", "transacted_on"]);
        })
        .await
}
