import SubscriptionForm from '@/components/SubscriptionForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Tambah Langganan">
            <div className="pixel-card bg-surface p-5 sm:p-6">
                <p className="mb-6 text-sm text-ink-muted">
                    Isi detail langganan. Tanggal tagihan berikutnya akan dihitung otomatis.
                </p>
                <SubscriptionForm action="/subscriptions" method="post" />
            </div>
        </AppLayout>
    );
}
