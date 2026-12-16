use app::models::{BillingCycle, Subscription, User};
use laravel::testing::prelude::*;
use laravel::time::{ZonedDateTime, civil::date};

#[laravel::test]
async fn subscription_factory_creates_a_subscription_for_a_user(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let subscription = Subscription::factory().for_(Subscription::user, &user).create().await?;

    assert_eq!(subscription.user_id, user.id);
    assert_eq!(subscription.name, "Netflix");
    assert_eq!(subscription.category, "Hiburan");
    assert_eq!(subscription.amount, 50_000);
    assert_eq!(subscription.billing_cycle, BillingCycle::Monthly);
    assert_eq!(subscription.reminder_days_before, 3);
    assert!(subscription.is_active);
    assert!(subscription.reminder_sent_for_date.is_none());

    let loaded = Subscription::find(subscription.id)
        .await?
        .expect("subscription should exist");
    assert_eq!(loaded.user_id, user.id);

    let subscriptions = user.subscriptions().get().await?;
    assert_eq!(subscriptions.len(), 1);
    assert_eq!(subscriptions[0].id, subscription.id);

    Ok(())
}

#[laravel::test]
async fn next_billing_date_is_the_start_date_when_it_is_today_or_later(_app: Application) -> laravel::Result<()> {
    let today = date(2026, 12, 8);
    let future = date(2027, 1, 15);

    assert_eq!(BillingCycle::Monthly.next_billing_date(today, today)?, today);
    assert_eq!(BillingCycle::Monthly.next_billing_date(future, today)?, future);

    Ok(())
}

#[laravel::test]
async fn monthly_next_billing_date_advances_to_the_next_anchor_date(_app: Application) -> laravel::Result<()> {
    let started_at = date(2026, 1, 15);

    assert_eq!(
        BillingCycle::Monthly.next_billing_date(started_at, date(2026, 1, 20))?,
        date(2026, 2, 15)
    );
    assert_eq!(
        BillingCycle::Monthly.next_billing_date(started_at, date(2026, 2, 15))?,
        date(2026, 2, 15)
    );

    Ok(())
}

#[laravel::test]
async fn monthly_next_billing_date_keeps_the_end_of_month_anchor(_app: Application) -> laravel::Result<()> {
    let started_at = date(2026, 1, 31);

    assert_eq!(
        BillingCycle::Monthly.next_billing_date(started_at, date(2026, 2, 1))?,
        date(2026, 2, 28)
    );
    assert_eq!(
        BillingCycle::Monthly.next_billing_date(started_at, date(2026, 2, 28))?,
        date(2026, 2, 28)
    );
    assert_eq!(
        BillingCycle::Monthly.next_billing_date(started_at, date(2026, 3, 1))?,
        date(2026, 3, 31)
    );

    Ok(())
}

#[laravel::test]
async fn yearly_next_billing_date_advances_to_the_next_anchor_date(_app: Application) -> laravel::Result<()> {
    let started_at = date(2024, 3, 10);

    assert_eq!(
        BillingCycle::Yearly.next_billing_date(started_at, date(2024, 3, 11))?,
        date(2025, 3, 10)
    );
    assert_eq!(
        BillingCycle::Yearly.next_billing_date(started_at, date(2026, 3, 10))?,
        date(2026, 3, 10)
    );

    Ok(())
}

#[laravel::test]
async fn yearly_next_billing_date_handles_leap_day_starts(_app: Application) -> laravel::Result<()> {
    let started_at = date(2024, 2, 29);

    assert_eq!(
        BillingCycle::Yearly.next_billing_date(started_at, date(2025, 2, 28))?,
        date(2025, 2, 28)
    );
    assert_eq!(
        BillingCycle::Yearly.next_billing_date(started_at, date(2025, 3, 1))?,
        date(2026, 2, 28)
    );
    assert_eq!(
        BillingCycle::Yearly.next_billing_date(started_at, date(2028, 2, 29))?,
        date(2028, 2, 29)
    );

    Ok(())
}

#[laravel::test]
async fn next_billing_date_advances_past_multiple_cycles(_app: Application) -> laravel::Result<()> {
    assert_eq!(
        BillingCycle::Monthly.next_billing_date(date(2020, 1, 15), date(2026, 12, 8))?,
        date(2026, 12, 15)
    );
    assert_eq!(
        BillingCycle::Yearly.next_billing_date(date(2020, 6, 1), date(2026, 12, 8))?,
        date(2027, 6, 1)
    );

    Ok(())
}

fn subscription_form(name: &'static str, cycle: &'static str) -> [(&'static str, &'static str); 7] {
    [
        ("name", name),
        ("category", "Hiburan"),
        ("amount", "50000"),
        ("billing_cycle", cycle),
        ("started_at", "2026-06-15"),
        ("reminder_days_before", "3"),
        ("is_active", "1"),
    ]
}

async fn travel_to_december_10(app: &Application) -> laravel::Result<()> {
    let today: ZonedDateTime = "2026-12-10T09:00:00+00:00[UTC]".parse()?;
    app.travel_to(today);

    Ok(())
}

#[laravel::test]
async fn guests_cannot_manage_subscriptions(app: Application) -> laravel::Result<()> {
    app.get("/subscriptions").await.assert_redirect_to("/login");
    app.post("/subscriptions")
        .form(subscription_form("Spotify", "monthly"))
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn store_rejects_invalid_input(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/subscriptions")
        .acting_as(&user)
        .from("/subscriptions/create")
        .form([
            ("name", ""),
            ("category", "Hiburan"),
            ("amount", "50000"),
            ("billing_cycle", "monthly"),
            ("started_at", "2026-06-15"),
            ("reminder_days_before", "3"),
            ("is_active", "1"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name"]);

    Ok(())
}

#[laravel::test]
async fn user_can_store_a_subscription_with_a_calculated_billing_date(app: Application) -> laravel::Result<()> {
    travel_to_december_10(&app).await?;
    let user = User::factory().create().await?;

    app.post("/subscriptions")
        .acting_as(&user)
        .form(subscription_form("Spotify", "monthly"))
        .await
        .assert_redirect_to("/subscriptions");

    let subscription = Subscription::query()
        .filter(Subscription::user_id.eq(user.id))
        .first()
        .await?
        .expect("subscription should exist");

    assert_eq!(subscription.user_id, user.id);
    assert_eq!(subscription.name, "Spotify");
    assert_eq!(subscription.amount, 50_000);
    assert_eq!(subscription.billing_cycle, BillingCycle::Monthly);
    assert_eq!(subscription.started_at, date(2026, 6, 15));
    assert_eq!(subscription.next_billing_date, date(2026, 12, 15));
    assert_eq!(subscription.reminder_days_before, 3);
    assert!(subscription.is_active);
    assert!(subscription.reminder_sent_for_date.is_none());

    Ok(())
}

#[laravel::test]
async fn index_only_lists_the_authenticated_users_subscriptions(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    Subscription::factory().for_(Subscription::user, &user).create().await?;
    Subscription::factory().for_(Subscription::user, &user).create().await?;
    Subscription::factory()
        .for_(Subscription::user, &other)
        .create()
        .await?;

    app.get("/subscriptions")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Subscriptions/Index")
        .has_count("subscriptions", 2);

    app.get("/subscriptions")
        .acting_as(&other)
        .await
        .assert_inertia()
        .component("Subscriptions/Index")
        .has_count("subscriptions", 1);

    Ok(())
}

#[laravel::test]
async fn create_and_edit_pages_are_available_to_the_owner(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let subscription = Subscription::factory().for_(Subscription::user, &user).create().await?;

    app.get("/subscriptions/create")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Subscriptions/Create");

    app.get(format!("/subscriptions/{}/edit", subscription.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Subscriptions/Edit")
        .has("subscription");

    Ok(())
}

#[laravel::test]
async fn owner_can_view_a_subscription(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let subscription = Subscription::factory().for_(Subscription::user, &user).create().await?;

    app.get(format!("/subscriptions/{}", subscription.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Subscriptions/Show")
        .has("subscription");

    Ok(())
}

#[laravel::test]
async fn another_user_cannot_open_a_subscription(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let subscription = Subscription::factory()
        .for_(Subscription::user, &owner)
        .create()
        .await?;

    app.get(format!("/subscriptions/{}", subscription.id))
        .acting_as(&other)
        .await
        .assert_not_found();

    app.get(format!("/subscriptions/{}/edit", subscription.id))
        .acting_as(&other)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn owner_can_update_a_subscription(app: Application) -> laravel::Result<()> {
    travel_to_december_10(&app).await?;
    let user = User::factory().create().await?;
    let subscription = Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|subscription, _| {
            subscription
                .name("Netflix")
                .started_at(date(2026, 6, 15))
                .next_billing_date(date(2026, 12, 15))
        })
        .create()
        .await?;

    app.put(format!("/subscriptions/{}", subscription.id))
        .acting_as(&user)
        .form(subscription_form("Spotify", "yearly"))
        .await
        .assert_redirect_to("/subscriptions");

    let updated = Subscription::find(subscription.id)
        .await?
        .expect("subscription should exist");

    assert_eq!(updated.name, "Spotify");
    assert_eq!(updated.billing_cycle, BillingCycle::Yearly);
    assert_eq!(updated.next_billing_date, date(2027, 6, 15));

    Ok(())
}

#[laravel::test]
async fn another_user_cannot_update_a_subscription(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let subscription = Subscription::factory()
        .for_(Subscription::user, &owner)
        .state(|subscription, _| subscription.name("Netflix"))
        .create()
        .await?;

    app.put(format!("/subscriptions/{}", subscription.id))
        .acting_as(&other)
        .form(subscription_form("Spotify", "yearly"))
        .await
        .assert_not_found();

    let unchanged = Subscription::find(subscription.id)
        .await?
        .expect("subscription should exist");
    assert_eq!(unchanged.name, "Netflix");
    assert_eq!(unchanged.user_id, owner.id);

    Ok(())
}

#[laravel::test]
async fn owner_can_delete_a_subscription(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let subscription = Subscription::factory().for_(Subscription::user, &user).create().await?;

    app.delete(format!("/subscriptions/{}", subscription.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/subscriptions");

    assert!(Subscription::find(subscription.id).await?.is_none());

    Ok(())
}

#[laravel::test]
async fn another_user_cannot_delete_a_subscription(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let subscription = Subscription::factory()
        .for_(Subscription::user, &owner)
        .create()
        .await?;

    app.delete(format!("/subscriptions/{}", subscription.id))
        .acting_as(&other)
        .await
        .assert_not_found();

    assert!(Subscription::find(subscription.id).await?.is_some());

    Ok(())
}
