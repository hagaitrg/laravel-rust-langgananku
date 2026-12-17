use laravel::console::{Console, command};

use crate::actions::subscriptions::send_due_reminders;

/// Kirim pengingat tagihan langganan yang akan jatuh tempo.
#[command("subscriptions:remind")]
async fn send_subscription_reminders(console: &mut Console) -> laravel::Result<()> {
    let today = laravel::now().date();
    send_due_reminders::handle(today).await?;
    console.success("Pengingat langganan selesai diproses.");

    Ok(())
}
