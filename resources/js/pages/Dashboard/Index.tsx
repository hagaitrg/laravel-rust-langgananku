import { Link } from '@inertiajs/react';

import { PixelCalendar, PixelCoin } from '@/components/PixelIcons';
import AppLayout from '@/layouts/AppLayout';
import type { Subscription } from '@/types/subscription';

interface Props {
    total_bulanan: number;
    tagihan_terdekat: Subscription[];
}

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export default function Index({ total_bulanan, tagihan_terdekat }: Props) {
    return (
        <AppLayout
            title="Dashboard"
            actions={
                <Link href="/subscriptions" className="pixel-btn-secondary">
                    Lihat semua langganan
                </Link>
            }
        >
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div className="pixel-card bg-mint/70 p-5 sm:p-6">
                    <p className="text-sm text-ink-muted">Total pengeluaran per bulan</p>
                    <p className="mt-3 font-pixel text-xl leading-8 sm:text-2xl">{rupiah.format(total_bulanan)}</p>
                    <p className="mt-3 text-sm text-ink-muted">
                        Dihitung dari langganan aktif. Langganan tahunan dibagi 12.
                    </p>
                </div>
                <div className="pixel-card bg-sky/70 p-5 sm:p-6">
                    <p className="text-sm text-ink-muted">Tagihan terdekat</p>
                    <p className="mt-3 font-pixel text-xl leading-8 sm:text-2xl">{tagihan_terdekat.length}</p>
                    <p className="mt-3 text-sm text-ink-muted">Menampilkan sampai 5 tagihan aktif berikutnya.</p>
                </div>
            </div>

            <div className="pixel-card bg-surface p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="font-pixel text-[11px] leading-5 sm:text-xs">5 tagihan terdekat</h2>
                    <Link href="/subscriptions/create" className="pixel-link text-sm font-bold">
                        Tambah langganan
                    </Link>
                </div>

                {tagihan_terdekat.length === 0 ? (
                    <div className="pixel-card-soft bg-paper p-6 text-sm text-ink-muted">
                        Belum ada tagihan aktif yang akan datang.
                    </div>
                ) : (
                    <ul className="grid gap-3">
                        {tagihan_terdekat.map((subscription) => (
                            <li key={subscription.id} className="pixel-card-soft bg-paper p-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <Link
                                            href={`/subscriptions/${subscription.id}`}
                                            className="pixel-link font-bold"
                                        >
                                            {subscription.name}
                                        </Link>
                                        <p className="mt-1 text-sm text-ink-muted">{subscription.category}</p>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-sm">
                                        <span className="inline-flex items-center gap-2">
                                            <PixelCoin className="h-4 w-4 text-ink-muted" />
                                            {rupiah.format(subscription.amount)}
                                            <span className="text-ink-muted">
                                                / {subscription.billing_cycle === 'monthly' ? 'bulan' : 'tahun'}
                                            </span>
                                        </span>
                                        <span className="inline-flex items-center gap-2">
                                            <PixelCalendar className="h-4 w-4 text-ink-muted" />
                                            {subscription.next_billing_date}
                                        </span>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AppLayout>
    );
}
