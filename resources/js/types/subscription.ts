export type BillingCycle = 'monthly' | 'yearly';

export interface Subscription {
    id: number;
    name: string;
    category: string;
    amount: number;
    billing_cycle: BillingCycle;
    started_at: string;
    reminder_days_before: number;
    is_active: boolean;
    next_billing_date: string;
    reminder_sent_for_date: string | null;
    created_at: string;
    updated_at: string;
}

export interface SubscriptionFormData {
    name: string;
    category: string;
    amount: string;
    billing_cycle: BillingCycle;
    started_at: string;
    reminder_days_before: string;
    is_active: string;
}
