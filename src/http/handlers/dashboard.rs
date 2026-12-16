use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Subscription, User};

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let subscriptions = Subscription::query()
        .filter(Subscription::user_id.eq(user.id))
        .filter(Subscription::is_active.eq(true))
        .order_by(Subscription::next_billing_date.asc())
        .order_by(Subscription::id.asc())
        .get()
        .await?;

    let total_bulanan: i64 = subscriptions.iter().map(Subscription::monthly_cost).sum();
    let tagihan_terdekat: Vec<Subscription> = subscriptions.into_iter().take(5).collect();

    Ok(inertia::render(
        "Dashboard/Index",
        props! {
            total_bulanan,
            tagihan_terdekat,
        },
    ))
}
