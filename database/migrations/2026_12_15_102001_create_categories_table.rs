use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name").length(120);
            table.string("kind").length(20);
            table.string("color").length(20).default("#6366f1");
            table.timestamps();

            table.unique(["user_id", "kind", "name"]);
        })
        .await
}
