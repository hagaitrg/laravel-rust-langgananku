use app::models::User;
use app::seeders::{DEMO_EMAIL, users};
use laravel::testing::prelude::*;

#[laravel::test]
async fn seeded_user_can_log_in(app: Application) -> laravel::Result<()> {
    app.seed(users).await;

    let user = User::query()
        .filter(User::email.eq(DEMO_EMAIL))
        .first()
        .await?
        .expect("seeded user should exist");

    app.post("/login")
        .form([("email", DEMO_EMAIL), ("password", "password")])
        .await
        .assert_redirect_to("/subscriptions")
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn user_seeder_does_not_duplicate_the_account(app: Application) -> laravel::Result<()> {
    app.seed(users).await;
    app.seed(users).await;

    let matches = User::query().filter(User::email.eq(DEMO_EMAIL)).get().await?;

    assert_eq!(matches.len(), 1);

    Ok(())
}
