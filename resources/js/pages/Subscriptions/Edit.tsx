import SubscriptionForm from '@/components/SubscriptionForm';
import AppLayout from '@/layouts/AppLayout';
import type { Subscription } from '@/types/subscription';

interface Props {
    subscription: Subscription;
}

export default function Edit({ subscription }: Props) {
    return (
        <AppLayout title="Ubah Langganan">
            <div className="pixel-card bg-surface p-5 sm:p-6">
                <p className="mb-6 text-sm text-ink-muted">
                    Perbarui detail langganan. Tanggal tagihan berikutnya akan dihitung ulang otomatis.
                </p>
                <SubscriptionForm
                    action={`/subscriptions/${subscription.id}`}
                    method="put"
                    subscription={subscription}
                />
            </div>
        </AppLayout>
    );
}
