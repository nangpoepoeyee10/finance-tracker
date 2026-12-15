use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("budgets", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("category_id").constrained().cascade_on_delete();
            table.string("currency").length(10);
            table.string("month").length(7);
            table.decimal("amount", 15, 2);
            table.timestamps();

            table.unique(["user_id", "category_id", "currency", "month"]);
            table.index(["user_id", "month"]);
        })
        .await
}
