use laravel::mail::Mailable;
use laravel::notification;
use laravel::time::civil::Date;

use crate::models::User;

pub struct SubscriptionDueSoon {
    pub subscription_name: String,
    pub amount: i64,
    pub next_billing_date: Date,
    pub reminder_days_before: i32,
}

#[notification]
impl SubscriptionDueSoon {
    fn mail(&self, _user: &User) -> impl Mailable {
        SubscriptionDueSoonMail {
            subscription_name: self.subscription_name.clone(),
            amount_rupiah: format_rupiah(self.amount),
            next_billing_date: self.next_billing_date.to_string(),
            intro_line: intro_line(self.reminder_days_before),
        }
    }
}

#[derive(Mailable)]
#[mail(subject = "Pengingat tagihan: {subscription_name}")]
pub struct SubscriptionDueSoonMail {
    pub subscription_name: String,
    pub amount_rupiah: String,
    pub next_billing_date: String,
    pub intro_line: String,
}

fn intro_line(reminder_days_before: i32) -> String {
    match reminder_days_before {
        0 => "Langganan ini akan ditagih hari ini.".to_string(),
        1 => "Langganan ini akan ditagih besok.".to_string(),
        n if n < 0 => "Langganan ini akan segera ditagih.".to_string(),
        n => format!("Langganan ini akan ditagih dalam {n} hari."),
    }
}

fn format_rupiah(amount: i64) -> String {
    let digits = amount.abs().to_string();
    let mut out = String::new();
    for (i, ch) in digits.chars().rev().enumerate() {
        if i > 0 && i % 3 == 0 {
            out.push('.');
        }
        out.push(ch);
    }
    let formatted: String = out.chars().rev().collect();
    if amount < 0 {
        format!("-Rp{formatted}")
    } else {
        format!("Rp{formatted}")
    }
}
