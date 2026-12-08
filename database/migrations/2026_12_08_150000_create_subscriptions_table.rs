use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscriptions", |table| {
            table.id();
            table
                .foreign_id("user_id")
                .constrained()
                .cascade_on_delete();
            table.string("name");
            table.string("category");
            table.big_integer("amount");
            table.string("billing_cycle");
            table.date("started_at");
            table.integer("reminder_days_before").default(3);
            table.boolean("is_active").default(true);
            table.date("next_billing_date");
            table.date("reminder_sent_for_date").nullable();
            table.timestamps();

            table.index(["user_id", "is_active", "next_billing_date"]);
            table.index(["is_active", "next_billing_date"]);
        })
        .await
}
