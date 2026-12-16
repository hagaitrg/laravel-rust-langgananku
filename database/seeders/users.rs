use laravel::db::seeder;
use laravel::model::create;

use crate::models::User;

pub const DEMO_EMAIL: &str = "demo@langgananku.test";
pub const DEMO_PASSWORD: &str = "password";

/// Seed an account that can be used to log in locally.
#[seeder(without_events)]
pub async fn users() -> laravel::Result<()> {
    User::first_or_create(
        User::email.eq(DEMO_EMAIL),
        create!(User::factory() {
            name: "Demo User",
            email: DEMO_EMAIL,
            password: DEMO_PASSWORD,
        }),
    )
    .await?;

    Ok(())
}
