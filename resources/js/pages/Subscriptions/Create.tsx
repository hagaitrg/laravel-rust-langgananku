import { PixelSparkle } from '@/components/PixelIcons';
import SubscriptionForm from '@/components/SubscriptionForm';
import AppLayout from '@/layouts/AppLayout';

export default function Create() {
    return (
        <AppLayout title="Tambah Langganan">
            <div className="pixel-card bg-surface p-5 sm:p-6">
                <div className="mb-6 flex items-start gap-3 border-b-2 border-ink/10 pb-5">
                    <span className="mt-0.5 flex h-10 w-10 items-center justify-center border-2 border-ink bg-lemon shadow-pixel-sm">
                        <PixelSparkle className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="font-bold">Langganan baru</p>
                        <p className="mt-1 text-sm leading-6 text-ink-muted">
                            Isi detailnya dengan santai. Tanggal tagihan berikutnya akan dihitung otomatis.
                        </p>
                    </div>
                </div>
                <SubscriptionForm action="/subscriptions" method="post" />
            </div>
        </AppLayout>
    );
}
