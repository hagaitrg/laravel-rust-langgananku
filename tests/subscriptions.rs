use app::models::{BillingCycle, Subscription, User};
use laravel::testing::prelude::*;
use laravel::time::civil::date;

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
