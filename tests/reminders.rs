use app::actions::subscriptions::send_due_reminders;
use app::models::{BillingCycle, Subscription, User};
use app::notifications::subscription_due_soon::SubscriptionDueSoon;
use laravel::notification;
use laravel::testing::prelude::*;
use laravel::time::civil::date;

#[laravel::test]
async fn command_mengirim_pengingingat_untuk_tagihan_dalam_rentang_reminder(_app: Application) -> laravel::Result<()> {
    let notifications = notification::fake();

    let user = User::factory()
        .state(|u, _| u.name("Budi").email("budi@example.com"))
        .create()
        .await?;

    let due = Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Netflix")
                .category("Hiburan")
                .amount(55_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2025, 12, 10))
                .reminder_days_before(3)
                .is_active(true)
                .next_billing_date(date(2025, 12, 10))
        })
        .create()
        .await?;

    let _not_due_yet = Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Spotify")
                .category("Musik")
                .amount(30_000_i64)
                .started_at(date(2025, 12, 20))
                .reminder_days_before(3)
                .is_active(true)
                .next_billing_date(date(2025, 12, 20))
        })
        .create()
        .await?;

    let _inactive = Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Inactive")
                .amount(10_000_i64)
                .started_at(date(2025, 12, 10))
                .reminder_days_before(3)
                .is_active(false)
                .next_billing_date(date(2025, 12, 10))
        })
        .create()
        .await?;

    send_due_reminders::handle(date(2025, 12, 8)).await?;

    notifications.assert_sent_to::<SubscriptionDueSoon>(&user);
    notifications.assert_sent_times::<SubscriptionDueSoon>(1);
    notifications.assert_sent_to_where::<SubscriptionDueSoon>(&user, |sent| {
        let n = sent.notification();
        n.subscription_name == "Netflix"
            && n.amount == 55_000
            && n.next_billing_date == date(2025, 12, 10)
            && n.reminder_days_before == 3
            && sent
                .mail()
                .is_some_and(|m| m.subject().contains("Pengingat tagihan: Netflix"))
    });

    let due = Subscription::find(due.id).await?.expect("ada");
    assert_eq!(due.reminder_sent_for_date, Some(date(2025, 12, 10)));

    Ok(())
}

#[laravel::test]
async fn command_idempoten_tidak_mengirim_dua_kali_untuk_tagihan_yang_sama(_app: Application) -> laravel::Result<()> {
    let notifications = notification::fake();
    let user = User::factory().create().await?;

    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Netflix")
                .amount(55_000_i64)
                .started_at(date(2025, 12, 10))
                .reminder_days_before(3)
                .is_active(true)
                .next_billing_date(date(2025, 12, 10))
        })
        .create()
        .await?;

    send_due_reminders::handle(date(2025, 12, 8)).await?;
    send_due_reminders::handle(date(2025, 12, 8)).await?;

    notifications.assert_sent_times::<SubscriptionDueSoon>(1);
    Ok(())
}

#[laravel::test]
async fn command_memperbarui_next_billing_date_yang_sudah_lewat_dan_mengirim_siklus_berikutnya(
    _app: Application,
) -> laravel::Result<()> {
    let notifications = notification::fake();
    let user = User::factory().create().await?;

    let sub = Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("Spotify")
                .amount(30_000_i64)
                .billing_cycle(BillingCycle::Monthly)
                .started_at(date(2025, 11, 10))
                .reminder_days_before(2)
                .is_active(true)
                .next_billing_date(date(2025, 11, 10))
                .reminder_sent_for_date(Some(date(2025, 11, 10)))
        })
        .create()
        .await?;

    // 2025-12-09: next_billing_date lama (2025-11-10) sudah lewat -> maju ke 2025-12-10,
    // lalu karena H-1 (2025-12-09) pengingat dikirim sekali untuk siklus baru.
    send_due_reminders::handle(date(2025, 12, 9)).await?;

    let sub = Subscription::find(sub.id).await?.expect("ada");
    assert_eq!(sub.next_billing_date, date(2025, 12, 10));
    assert_eq!(sub.reminder_sent_for_date, Some(date(2025, 12, 10)));

    notifications.assert_sent_times::<SubscriptionDueSoon>(1);
    notifications.assert_sent_to_where::<SubscriptionDueSoon>(&user, |sent| {
        sent.notification().next_billing_date == date(2025, 12, 10)
    });

    // Jalankan lagi: tidak kirim duplikat.
    send_due_reminders::handle(date(2025, 12, 9)).await?;
    notifications.assert_sent_times::<SubscriptionDueSoon>(1);

    Ok(())
}

#[laravel::test]
async fn command_tidak_mengirim_jika_tagihan_masih_di_luar_rentang(_app: Application) -> laravel::Result<()> {
    let notifications = notification::fake();
    let user = User::factory().create().await?;

    Subscription::factory()
        .for_(Subscription::user, &user)
        .state(|s, _| {
            s.name("HBO")
                .amount(60_000_i64)
                .started_at(date(2025, 12, 20))
                .reminder_days_before(3)
                .is_active(true)
                .next_billing_date(date(2025, 12, 20))
        })
        .create()
        .await?;

    send_due_reminders::handle(date(2025, 12, 8)).await?;

    notifications.assert_not_sent::<SubscriptionDueSoon>();
    Ok(())
}
