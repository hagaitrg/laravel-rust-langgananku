mod inspire;
mod send_subscription_reminders;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.command("subscriptions:remind").daily_at("07:00");
}
