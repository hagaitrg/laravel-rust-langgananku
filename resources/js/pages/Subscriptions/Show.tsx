import { Form, Link } from '@inertiajs/react';

import { PixelArrowLeft, PixelCalendar, PixelCoin } from '@/components/PixelIcons';
import AppLayout from '@/layouts/AppLayout';
import type { Subscription } from '@/types/subscription';

interface Props {
    subscription: Subscription;
}

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export default function Show({ subscription }: Props) {
    const rows: [string, string][] = [
        ['Kategori', subscription.category],
        ['Harga', rupiah.format(subscription.amount)],
        ['Siklus', subscription.billing_cycle === 'monthly' ? 'Bulanan' : 'Tahunan'],
        ['Tanggal mulai', subscription.started_at],
        ['Tagihan berikutnya', subscription.next_billing_date],
        ['Pengingat', `${subscription.reminder_days_before} hari sebelum tagihan`],
        ['Status', subscription.is_active ? 'Aktif' : 'Nonaktif'],
    ];

    return (
        <AppLayout title={subscription.name}>
            <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-6">
                <div className="pixel-card bg-surface p-4 sm:p-6">
                    <div className="mb-6 flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="pixel-badge bg-peach/70">{subscription.category}</span>
                        {subscription.is_active ? (
                            <span className="pixel-badge bg-mint">Aktif</span>
                        ) : (
                            <span className="pixel-badge bg-pink">Nonaktif</span>
                        )}
                        <span className="pixel-chip bg-sky/40">
                            <PixelCoin className="h-4 w-4 text-ink-muted" />
                            <span className="break-words">{rupiah.format(subscription.amount)}</span>
                        </span>
                        <span className="pixel-chip bg-lemon/40">
                            <PixelCalendar className="h-4 w-4 text-ink-muted" />
                            {subscription.next_billing_date}
                        </span>
                    </div>

                    <dl className="grid gap-4 sm:grid-cols-2">
                        {rows.map(([label, value]) => (
                            <div key={label} className="pixel-card-soft pixel-hover bg-paper p-4">
                                <dt className="text-sm text-ink-muted">{label}</dt>
                                <dd className="mt-2 break-words text-base font-bold text-ink">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="pixel-card bg-lavender/30 p-4 sm:p-6">
                    <p className="font-pixel text-[10px] leading-5 text-ink-muted">AKSI CEPAT</p>
                    <p className="mt-3 text-sm leading-6 text-ink-muted">
                        Butuh ubah data atau hapus langganan ini? Bisa dari sini.
                    </p>

                    <div className="mt-6 flex flex-col gap-3">
                        <Link href={`/subscriptions/${subscription.id}/edit`} className="pixel-btn w-full">
                            Ubah langganan
                        </Link>
                        <Link href="/subscriptions" className="pixel-btn-secondary w-full">
                            <PixelArrowLeft className="h-4 w-4" />
                            Kembali ke daftar
                        </Link>
                        <Form action={`/subscriptions/${subscription.id}`} method="delete">
                            <button type="submit" className="pixel-btn-danger w-full justify-center py-3">
                                Hapus langganan
                            </button>
                        </Form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
