use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;

use crate::models::{BillingCycle, Subscription, SubscriptionPolicy, User};

fn default_reminder_days_before() -> i32 {
    3
}

fn default_is_active() -> bool {
    true
}

#[laravel::input(fills = Subscription)]
#[validate(authenticated)]
pub struct SubscriptionForm {
    #[validate(
        required.message("Nama langganan wajib diisi."),
        max_length(100).message("Nama langganan maksimal 100 karakter.")
    )]
    pub name: String,
    #[validate(
        required.message("Kategori wajib diisi."),
        max_length(50).message("Kategori maksimal 50 karakter.")
    )]
    pub category: String,
    #[validate(required.message("Harga wajib diisi."), min_value(0).message("Harga tidak boleh negatif."))]
    pub amount: i64,
    #[validate(required.message("Siklus tagihan wajib dipilih."))]
    pub billing_cycle: BillingCycle,
    #[validate(
        required.message("Tanggal mulai wajib diisi."),
        date.message("Tanggal mulai harus berupa tanggal yang valid.")
    )]
    pub started_at: Date,
    #[serde(default = "default_reminder_days_before")]
    #[validate(
        min_value(0).message("Jumlah hari pengingat tidak boleh negatif."),
        max_value(365).message("Jumlah hari pengingat maksimal 365 hari.")
    )]
    pub reminder_days_before: i32,
    #[serde(default = "default_is_active")]
    pub is_active: bool,
}

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let subscriptions = Subscription::query()
        .filter(Subscription::user_id.eq(user.id))
        .order_by(Subscription::next_billing_date.asc())
        .order_by(Subscription::id.asc())
        .get()
        .await?;

    Ok(inertia::render("Subscriptions/Index", props! { subscriptions }))
}

pub async fn create() -> Page {
    inertia::render("Subscriptions/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<SubscriptionForm>,
) -> laravel::Result<Redirect> {
    let next_billing_date = next_billing_date(&input)?;

    create!(Subscription {
        user: &user,
        next_billing_date: next_billing_date,
        ..input
    })
    .await?;

    inertia::flash("toast", "Langganan berhasil ditambahkan.")?;

    Ok(redirect!(self::index))
}

pub async fn show(Params(id): Params<u64>, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let subscription = owned_subscription(&user, id).await?;
    user.authorize(SubscriptionPolicy::view, &subscription).await?;

    Ok(inertia::render("Subscriptions/Show", props! { subscription }))
}

pub async fn edit(Params(id): Params<u64>, Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let subscription = owned_subscription(&user, id).await?;
    user.authorize(SubscriptionPolicy::update, &subscription).await?;

    Ok(inertia::render("Subscriptions/Edit", props! { subscription }))
}

pub async fn update(
    Params(id): Params<u64>,
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<SubscriptionForm>,
) -> laravel::Result<Redirect> {
    let mut subscription = owned_subscription(&user, id).await?;
    user.authorize(SubscriptionPolicy::update, &subscription).await?;

    let next_billing_date = next_billing_date(&input)?;

    update!(subscription {
        next_billing_date: next_billing_date,
        ..input
    })
    .await?;

    inertia::flash("toast", "Langganan berhasil diperbarui.")?;

    Ok(redirect!(self::index))
}

pub async fn destroy(Params(id): Params<u64>, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let subscription = owned_subscription(&user, id).await?;
    user.authorize(SubscriptionPolicy::delete, &subscription).await?;

    subscription.delete().await?;

    inertia::flash("toast", "Langganan berhasil dihapus.")?;

    Ok(redirect!(self::index))
}

async fn owned_subscription(user: &User, id: u64) -> laravel::Result<Subscription> {
    Subscription::query()
        .filter(Subscription::user_id.eq(user.id))
        .filter(Subscription::id.eq(id))
        .first()
        .await?
        .or_abort(404)
}

fn next_billing_date(input: &SubscriptionForm) -> laravel::Result<Date> {
    Subscription::next_billing_date_for(input.billing_cycle, input.started_at, laravel::now().date())
}
