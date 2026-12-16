use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guest_can_open_the_login_page(app: Application) -> laravel::Result<()> {
    app.get("/login").await.assert_inertia().component("Auth/Login");

    Ok(())
}

#[laravel::test]
async fn validation_errors_are_in_indonesian(app: Application) -> laravel::Result<()> {
    app.post("/login")
        .json(json!({ "email": "", "password": "" }))
        .await
        .assert_status(422)
        .assert_invalid(&["email", "password"]);

    Ok(())
}

#[laravel::test]
async fn wrong_credentials_show_an_indonesian_error(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .json(json!({ "email": user.email, "password": "salah" }))
        .await
        .assert_status(422)
        .assert_invalid_messages(&[("email", "Email atau kata sandi salah.")]);

    Ok(())
}

#[laravel::test]
async fn user_can_log_in_and_then_open_subscriptions(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let response = app
        .post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await;

    response
        .assert_redirect_to("/subscriptions")
        .assert_authenticated_as(&user);

    app.get("/subscriptions")
        .with_cookies_from(&response)
        .await
        .assert_inertia()
        .component("Subscriptions/Index");

    Ok(())
}

#[laravel::test]
async fn logged_in_user_is_redirected_away_from_login(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/login")
        .acting_as(&user)
        .await
        .assert_redirect_to("/subscriptions");

    Ok(())
}

#[laravel::test]
async fn user_can_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let login = app
        .post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await;

    login.assert_redirect_to("/subscriptions");

    let logout = app.post("/logout").with_cookies_from(&login).await;

    logout.assert_redirect_to("/login");

    app.get("/subscriptions")
        .with_cookies_from(&logout)
        .await
        .assert_redirect_to("/login");

    Ok(())
}
