use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::{Timestamp, civil::Date};
use serde::{Deserialize, Serialize};

use crate::models::User;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum BillingCycle {
    Monthly,
    Yearly,
}

impl BillingCycle {
    pub fn next_billing_date(self, started_at: Date, today: Date) -> laravel::Result<Date> {
        if started_at >= today {
            return Ok(started_at);
        }

        let mut cycles = 1_i64;

        loop {
            let candidate = match self {
                BillingCycle::Monthly => started_at.checked_add(cycles.months())?,
                BillingCycle::Yearly => started_at.checked_add(cycles.years())?,
            };

            if candidate >= today {
                return Ok(candidate);
            }

            cycles += 1;
        }
    }
}

impl Subscription {
    pub fn next_billing_date_for(billing_cycle: BillingCycle, started_at: Date, today: Date) -> laravel::Result<Date> {
        billing_cycle.next_billing_date(started_at, today)
    }

    pub fn monthly_cost(&self) -> i64 {
        match self.billing_cycle {
            BillingCycle::Monthly => self.amount,
            BillingCycle::Yearly => self.amount / 12,
        }
    }
}

#[model]
pub struct Subscription {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub category: String,
    pub amount: i64,
    pub billing_cycle: BillingCycle,
    pub started_at: Date,
    #[default]
    pub reminder_days_before: i32,
    #[default]
    pub is_active: bool,
    pub next_billing_date: Date,
    pub reminder_sent_for_date: Option<Date>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct SubscriptionPolicy;

#[policy]
impl SubscriptionPolicy {
    pub fn view(user: &User, subscription: &Subscription) -> bool {
        user.id == subscription.user_id
    }

    pub fn update(user: &User, subscription: &Subscription) -> bool {
        user.id == subscription.user_id
    }

    pub fn delete(user: &User, subscription: &Subscription) -> bool {
        user.id == subscription.user_id
    }
}

#[factory(Subscription)]
pub struct SubscriptionFactory;

impl SubscriptionFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<Subscription> {
        create!(Subscription {
            user: User::factory(),
            name: "Netflix".to_string(),
            category: "Hiburan".to_string(),
            amount: 50_000_i64,
            billing_cycle: BillingCycle::Monthly,
            started_at: laravel::now().date(),
            reminder_days_before: 3_i32,
            is_active: true,
            next_billing_date: laravel::now().date(),
        })
    }

    pub fn yearly(self) -> Self {
        self.state(|subscription, _| subscription.billing_cycle(BillingCycle::Yearly).amount(1_200_000_i64))
    }

    pub fn inactive(self) -> Self {
        self.state(|subscription, _| subscription.is_active(false))
    }
}
