import { Link } from '@inertiajs/react';

import { PixelBell, PixelCalendar, PixelCoin, PixelPlus, PixelSparkle } from '@/components/PixelIcons';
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
                <Link href="/subscriptions/create" className="pixel-btn w-full sm:w-auto">
                    <PixelPlus className="h-4 w-4" />
                    Tambah langganan
                </Link>
            }
        >
            <section className="pixel-card relative mb-6 overflow-hidden bg-peach/50 p-4 sm:p-6">
                <div className="pixel-sparkle animate-floaty right-5 top-5 hidden bg-sky sm:block" />
                <div className="pixel-dots absolute inset-y-0 right-0 hidden w-1/3 opacity-40 lg:block" />
                <div className="relative max-w-2xl">
                    <p className="pixel-badge mb-4 bg-lemon">
                        <PixelSparkle className="h-3 w-3" />
                        Ringkasan hari ini
                    </p>
                    <p className="text-sm leading-7 text-ink sm:text-lg">
                        Pantau pengeluaran bulananmu dan cek tagihan yang paling dekat biar dompet tetap aman.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <span className="pixel-chip bg-surface/80">💡 Tip: cek tagihan terdekat setiap minggu</span>
                    </div>
                </div>
            </section>

            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="pixel-card pixel-hover bg-mint/70 p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm text-ink-muted">Total pengeluaran per bulan</p>
                            <p className="mt-3 break-words font-pixel text-lg leading-8 sm:text-2xl">
                                {rupiah.format(total_bulanan)}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-surface shadow-pixel-sm">
                            <PixelCoin className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-ink-muted">
                        Dari langganan aktif. Langganan tahunan otomatis dibagi 12.
                    </p>
                </div>

                <div className="pixel-card pixel-hover bg-sky/70 p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm text-ink-muted">Tagihan terdekat</p>
                            <p className="mt-3 font-pixel text-xl leading-8 sm:text-2xl">{tagihan_terdekat.length}</p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-surface shadow-pixel-sm">
                            <PixelBell className="h-5 w-5" />
                        </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-ink-muted">
                        Menampilkan sampai 5 tagihan aktif yang paling dekat.
                    </p>
                </div>
            </div>

            <div className="pixel-card bg-surface p-4 sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h2 className="font-pixel text-[11px] leading-5 sm:text-xs">5 tagihan terdekat</h2>
                        <p className="mt-2 text-sm leading-6 text-ink-muted">
                            Prioritaskan yang paling dekat tanggalnya.
                        </p>
                    </div>
                    <Link href="/subscriptions" className="pixel-link text-sm font-bold">
                        Lihat semua langganan
                    </Link>
                </div>

                {tagihan_terdekat.length === 0 ? (
                    <div className="pixel-card-soft bg-paper p-6 text-center sm:p-8">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-2 border-ink bg-lemon shadow-pixel-sm">
                            <PixelCalendar className="h-6 w-6" />
                        </div>
                        <p className="font-bold text-ink">Belum ada tagihan aktif.</p>
                        <p className="mt-2 text-sm leading-6 text-ink-muted">
                            Saat kamu menambah langganan aktif, 5 tagihan terdekat akan muncul di sini.
                        </p>
                        <Link href="/subscriptions/create" className="pixel-btn mt-5 w-full sm:w-auto">
                            <PixelPlus className="h-4 w-4" />
                            Tambah langganan pertama
                        </Link>
                    </div>
                ) : (
                    <ul className="grid gap-3">
                        {tagihan_terdekat.map((subscription, index) => (
                            <li key={subscription.id} className="pixel-card-soft pixel-hover bg-paper p-4">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-lavender font-pixel text-[9px] shadow-pixel-sm">
                                            {index + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <Link
                                                href={`/subscriptions/${subscription.id}`}
                                                className="pixel-link block break-words font-bold"
                                            >
                                                {subscription.name}
                                            </Link>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <span className="pixel-badge bg-peach/70">{subscription.category}</span>
                                                <span className="pixel-badge bg-mint">Aktif</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-sm lg:max-w-[55%] lg:justify-end">
                                        <span className="pixel-chip bg-surface">
                                            <PixelCoin className="h-4 w-4 text-ink-muted" />
                                            <span className="break-words">{rupiah.format(subscription.amount)}</span>
                                            <span className="text-ink-muted">
                                                / {subscription.billing_cycle === 'monthly' ? 'bulan' : 'tahun'}
                                            </span>
                                        </span>
                                        <span className="pixel-chip bg-lemon/40">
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
