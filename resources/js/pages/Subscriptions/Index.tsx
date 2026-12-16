import { Form, Link } from '@inertiajs/react';

import { PixelCalendar, PixelCoin, PixelPlus } from '@/components/PixelIcons';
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
    return (
        <AppLayout
            title="Daftar Langganan"
            actions={
                <Link href="/subscriptions/create" className="pixel-btn">
                    <PixelPlus className="h-4 w-4" />
                    Tambah langganan
                </Link>
            }
        >
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <SummaryCard label="Total langganan" value={String(subscriptions.length)} tone="bg-sky/70" />
                <SummaryCard
                    label="Aktif"
                    value={String(subscriptions.filter((item) => item.is_active).length)}
                    tone="bg-mint/70"
                />
                <SummaryCard
                    label="Nonaktif"
                    value={String(subscriptions.filter((item) => !item.is_active).length)}
                    tone="bg-pink/70"
                />
            </div>

            {subscriptions.length === 0 ? (
                <div className="pixel-card bg-surface p-10 text-center">
                    <p className="mx-auto mb-4 inline-flex border-2 border-ink bg-lemon px-3 py-2 font-pixel text-[10px]">
                        KOSONG
                    </p>
                    <p className="text-base text-ink">Belum ada langganan.</p>
                    <p className="mt-2 text-sm text-ink-muted">
                        Tambahkan langganan pertamamu supaya tagihannya mudah dipantau.
                    </p>
                </div>
            ) : (
                <div className="pixel-card overflow-hidden bg-surface">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                            <thead className="bg-lavender/60 text-ink">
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
                                        className="border-b border-ink/15 align-top last:border-0"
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
                                            <span className="inline-flex items-center gap-2">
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
            )}
        </AppLayout>
    );
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone: string }) {
    return (
        <div className={`pixel-card-soft p-4 ${tone}`}>
            <p className="text-sm text-ink-muted">{label}</p>
            <p className="mt-3 font-pixel text-xl leading-7">{value}</p>
        </div>
    );
}
