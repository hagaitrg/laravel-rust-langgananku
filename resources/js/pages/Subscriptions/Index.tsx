import { Form, Link } from '@inertiajs/react';

import { PixelCalendar, PixelCoin, PixelPlus, PixelSparkle } from '@/components/PixelIcons';
import AppLayout from '@/layouts/AppLayout';
import type { Subscription } from '@/types/subscription';

interface Props {
    subscriptions: Subscription[];
}

const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export default function Index({ subscriptions }: Props) {
    const aktif = subscriptions.filter((item) => item.is_active).length;
    const nonaktif = subscriptions.length - aktif;

    return (
        <AppLayout
            title="Daftar Langganan"
            actions={
                <Link href="/subscriptions/create" className="pixel-btn w-full sm:w-auto">
                    <PixelPlus className="h-4 w-4" />
                    Tambah langganan
                </Link>
            }
        >
            <section className="pixel-card relative mb-6 overflow-hidden bg-sky/35 p-4 sm:p-6">
                <div className="pixel-sparkle animate-floaty right-5 top-5 hidden bg-pink sm:block" />
                <p className="pixel-badge mb-3 bg-lemon">
                    <PixelSparkle className="h-3 w-3" />
                    Koleksi langgananmu
                </p>
                <p className="max-w-2xl text-sm leading-7 text-ink-muted sm:text-base">
                    Semua layanan yang kamu pakai ada di sini. Tambah, ubah, atau cek detailnya kapan saja.
                </p>
            </section>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <SummaryCard
                    label="Total langganan"
                    value={String(subscriptions.length)}
                    tone="bg-sky/70"
                    note="semua data milikmu"
                />
                <SummaryCard label="Aktif" value={String(aktif)} tone="bg-mint/70" note="masih berjalan" />
                <SummaryCard label="Nonaktif" value={String(nonaktif)} tone="bg-pink/70" note="sudah berhenti" />
            </div>

            {subscriptions.length === 0 ? (
                <div className="pixel-card bg-surface p-6 text-center sm:p-10">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-2 border-ink bg-lemon shadow-pixel-sm">
                        <PixelPlus className="h-6 w-6" />
                    </div>
                    <p className="font-pixel text-[11px] leading-5">Belum ada langganan</p>
                    <p className="mt-3 text-sm leading-6 text-ink-muted">
                        Yuk mulai catat langganan pertamamu supaya pengeluaran bulanan lebih kelihatan.
                    </p>
                    <Link href="/subscriptions/create" className="pixel-btn mt-5 w-full sm:w-auto">
                        <PixelPlus className="h-4 w-4" />
                        Tambah langganan pertama
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="grid gap-3 md:hidden">
                        {subscriptions.map((subscription) => (
                            <article key={subscription.id} className="pixel-card-soft bg-surface p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <Link
                                            href={`/subscriptions/${subscription.id}`}
                                            className="pixel-link block break-words font-bold"
                                        >
                                            {subscription.name}
                                        </Link>
                                        <p className="mt-2 text-sm text-ink-muted">{subscription.category}</p>
                                    </div>
                                    {subscription.is_active ? (
                                        <span className="pixel-badge shrink-0 bg-mint">Aktif</span>
                                    ) : (
                                        <span className="pixel-badge shrink-0 bg-pink">Nonaktif</span>
                                    )}
                                </div>

                                <div className="mt-4 grid gap-2 text-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-ink-muted">Harga</span>
                                        <span className="font-medium">{rupiah.format(subscription.amount)}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-ink-muted">Siklus</span>
                                        <span>{subscription.billing_cycle === 'monthly' ? 'Bulanan' : 'Tahunan'}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-ink-muted">Tagihan berikutnya</span>
                                        <span className="text-right">{subscription.next_billing_date}</span>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-2">
                                    <Link
                                        href={`/subscriptions/${subscription.id}/edit`}
                                        className="pixel-btn-secondary justify-center px-3 py-2"
                                    >
                                        Ubah
                                    </Link>
                                    <Form action={`/subscriptions/${subscription.id}`} method="delete">
                                        <button type="submit" className="pixel-btn-danger w-full justify-center py-2">
                                            Hapus
                                        </button>
                                    </Form>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="pixel-card hidden overflow-hidden bg-surface md:block">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-lavender/35 px-4 py-4">
                            <p className="text-sm font-bold">Tip: klik nama langganan untuk lihat detail.</p>
                            <span className="pixel-chip bg-surface/80">{subscriptions.length} item</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                                <thead className="bg-lavender/55 text-ink">
                                    <tr className="border-b-2 border-ink">
                                        <th className="px-4 py-4 font-bold">Nama</th>
                                        <th className="px-4 py-4 font-bold">Kategori</th>
                                        <th className="px-4 py-4 font-bold">Harga</th>
                                        <th className="px-4 py-4 font-bold">Siklus</th>
                                        <th className="px-4 py-4 font-bold">Tagihan berikutnya</th>
                                        <th className="px-4 py-4 font-bold">Status</th>
                                        <th className="px-4 py-4 font-bold">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {subscriptions.map((subscription) => (
                                        <tr
                                            key={subscription.id}
                                            className="border-b border-ink/15 align-top transition-colors hover:bg-lemon/20 last:border-0"
                                        >
                                            <td className="px-4 py-4 font-bold">
                                                <Link href={`/subscriptions/${subscription.id}`} className="pixel-link">
                                                    {subscription.name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="pixel-badge bg-peach/70">{subscription.category}</span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center gap-2 font-medium">
                                                    <PixelCoin className="h-4 w-4 text-ink-muted" />
                                                    {rupiah.format(subscription.amount)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                {subscription.billing_cycle === 'monthly' ? 'Bulanan' : 'Tahunan'}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="inline-flex items-center gap-2">
                                                    <PixelCalendar className="h-4 w-4 text-ink-muted" />
                                                    {subscription.next_billing_date}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                {subscription.is_active ? (
                                                    <span className="pixel-badge bg-mint">Aktif</span>
                                                ) : (
                                                    <span className="pixel-badge bg-pink">Nonaktif</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Link
                                                        href={`/subscriptions/${subscription.id}/edit`}
                                                        className="pixel-btn-secondary px-3 py-2"
                                                    >
                                                        Ubah
                                                    </Link>
                                                    <Form action={`/subscriptions/${subscription.id}`} method="delete">
                                                        <button type="submit" className="pixel-btn-danger">
                                                            Hapus
                                                        </button>
                                                    </Form>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

function SummaryCard({ label, value, tone, note }: { label: string; value: string; tone: string; note: string }) {
    return (
        <div className={`pixel-card-soft pixel-hover p-4 ${tone}`}>
            <p className="text-sm text-ink-muted">{label}</p>
            <p className="mt-3 font-pixel text-xl leading-7">{value}</p>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{note}</p>
        </div>
    );
}
