use app::models::{BillingCycle, Subscription, User};
use laravel::testing::prelude::*;
use laravel::time::civil::date;

#[laravel::test]
async fn dashboard_shows_monthly_total_and_five_nearest_active_bills(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Netflix")
                .amount(120_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 20))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Domain")
                .amount(1_200_000_i64)
                .billing_cycle(BillingCycle::Yearly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 10))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Spotify")
                .amount(60_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 15))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Cloud")
                .amount(36_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 25))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Gym")
                .amount(240_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 5))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("VPN")
                .amount(50_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 30))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Lama")
                .amount(999_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 1))
                .is_active(false)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &other)
        .state(|s, _| {
            s.name("Milik Orang Lain")
                .amount(888_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 2))
                .is_active(true)
        })
        .create()
        .await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard/Index")
        .equals("total_bulanan", 606_000_i64)
        .has_count("tagihan_terdekat", 5)
        .equals("tagihan_terdekat.0.name", "Gym")
        .equals("tagihan_terdekat.1.name", "Domain")
        .equals("tagihan_terdekat.2.name", "Spotify")
        .equals("tagihan_terdekat.3.name", "Netflix")
        .equals("tagihan_terdekat.4.name", "Cloud");

    Ok(())
}

#[laravel::test]
async fn dashboard_is_scoped_to_the_authenticated_user(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other = User::factory().create().await?;

    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Milik Saya")
                .amount(50_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 10))
                .is_active(true)
        })
        .create()
        .await?;
    Subscription::factory()
        .for_(Subscription::user, &other)
        .state(|s, _| {
            s.name("Milik Orang Lain")
                .amount(90_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2026, 1, 1))
                .next_billing_date(date(2026, 12, 1))
                .is_active(true)
        })
        .create()
        .await?;

    app.get("/dashboard")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Dashboard/Index")
        .equals("total_bulanan", 50_000_i64)
        .has_count("tagihan_terdekat", 1)
        .equals("tagihan_terdekat.0.name", "Milik Saya");

    Ok(())
}
