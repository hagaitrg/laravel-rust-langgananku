use app::models::{BillingCycle, Subscription, User};
use laravel::testing::prelude::*;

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
