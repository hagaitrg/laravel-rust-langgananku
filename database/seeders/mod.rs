mod users;

pub use users::{DEMO_EMAIL, DEMO_PASSWORD, users};

use laravel::db::seeder;

/// Seed the application's database.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    users().await?;

    Ok(())
}
