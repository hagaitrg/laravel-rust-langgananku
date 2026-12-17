import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { Subscription, SubscriptionFormData } from '@/types/subscription';

interface Props {
    action: string;
    method: 'post' | 'put';
    subscription?: Subscription;
}

export default function SubscriptionForm({ action, method, subscription }: Props) {
    return (
        <Form<SubscriptionFormData> action={action} method={method} className="space-y-6">
            {({ errors, processing }) => (
                <>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Nama langganan" error={errors.name}>
                            <input
                                className="pixel-input"
                                type="text"
                                name="name"
                                placeholder="Contoh: Spotify"
                                defaultValue={subscription?.name ?? ''}
                                required
                            />
                        </Field>

                        <Field label="Kategori" error={errors.category}>
                            <input
                                className="pixel-input"
                                type="text"
                                name="category"
                                placeholder="Contoh: Hiburan"
                                defaultValue={subscription?.category ?? ''}
                                required
                            />
                        </Field>

                        <Field label="Harga per siklus (Rp)" error={errors.amount}>
                            <input
                                className="pixel-input"
                                type="number"
                                name="amount"
                                min="0"
                                defaultValue={subscription?.amount ?? 50000}
                                required
                            />
                        </Field>

                        <Field label="Siklus tagihan" error={errors.billing_cycle}>
                            <select
                                className="pixel-input"
                                name="billing_cycle"
                                defaultValue={subscription?.billing_cycle ?? 'monthly'}
                            >
                                <option value="monthly">Bulanan</option>
                                <option value="yearly">Tahunan</option>
                            </select>
                        </Field>

                        <Field label="Tanggal mulai" error={errors.started_at}>
                            <input
                                className="pixel-input"
                                type="date"
                                name="started_at"
                                defaultValue={subscription?.started_at ?? ''}
                                required
                            />
                        </Field>

                        <Field label="Pengingat sebelum tagihan (hari)" error={errors.reminder_days_before}>
                            <input
                                className="pixel-input"
                                type="number"
                                name="reminder_days_before"
                                min="0"
                                max="365"
                                defaultValue={subscription?.reminder_days_before ?? 3}
                                required
                            />
                        </Field>

                        <Field label="Status" error={errors.is_active}>
                            <select
                                className="pixel-input"
                                name="is_active"
                                defaultValue={subscription?.is_active === false ? '0' : '1'}
                            >
                                <option value="1">Aktif</option>
                                <option value="0">Nonaktif</option>
                            </select>
                        </Field>
                    </div>

                    <div className="flex flex-col gap-3 border-t-2 border-ink/15 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                        <button className="pixel-btn w-full sm:w-auto" type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan langganan'}
                        </button>
                        <Link href="/subscriptions" className="pixel-link text-center text-sm font-bold sm:text-left">
                            Batal
                        </Link>
                    </div>
                </>
            )}
        </Form>
    );
}

function Field({ label, error, children }: { label: string; error?: unknown; children: ReactNode }) {
    return (
        <label className="pixel-label">
            <span>{label}</span>
            {children}
            {error ? (
                <span className="mt-2 block text-sm font-normal text-danger-ink">{errorMessage(error)}</span>
            ) : null}
        </label>
    );
}

function errorMessage(error: unknown): string {
    return Array.isArray(error) ? error.map(String).join(', ') : String(error);
}
