use laravel::model::update;
use laravel::notification;
use laravel::prelude::*;
use laravel::time::civil::Date;

use crate::models::{Subscription, User};
use crate::notifications::subscription_due_soon::SubscriptionDueSoon;

pub async fn handle(today: Date) -> laravel::Result<()> {
    let subscriptions = Subscription::query()
        .filter(Subscription::is_active.eq(true))
        .order_by(Subscription::id.asc())
        .get()
        .await?;

    for mut subscription in subscriptions {
        let next_billing_date =
            Subscription::next_billing_date_for(subscription.billing_cycle, subscription.started_at, today)?;

        let mut reminder_sent_for_date = subscription.reminder_sent_for_date;
        let mut current_next_billing_date = subscription.next_billing_date;

        if next_billing_date != current_next_billing_date {
            current_next_billing_date = next_billing_date;
            // Tanggal tagihan bergeser maju; penanda pengingat milik siklus sebelumnya.
            reminder_sent_for_date = None;
            update!(subscription {
                next_billing_date: current_next_billing_date,
                reminder_sent_for_date,
            })
            .await?;
        }

        let remind_on = current_next_billing_date.checked_sub(subscription.reminder_days_before.max(0).days())?;

        if remind_on > today || reminder_sent_for_date == Some(current_next_billing_date) {
            continue;
        }

        let Some(user) = User::find(subscription.user_id).await? else {
            continue;
        };

        notification::to(&user)
            .send(SubscriptionDueSoon {
                subscription_name: subscription.name.clone(),
                amount: subscription.amount,
                next_billing_date: current_next_billing_date,
                reminder_days_before: subscription.reminder_days_before,
            })
            .await?;

        update!(subscription {
            reminder_sent_for_date: Some(current_next_billing_date),
        })
        .await?;
    }

    Ok(())
}
