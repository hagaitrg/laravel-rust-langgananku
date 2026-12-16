import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AppLayout from '@/layouts/AppLayout';

interface LoginFormData {
    email: string;
    password: string;
    remember: string;
}

export default function Login() {
    return (
        <AppLayout title="Masuk" showLogout={false}>
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="pixel-card bg-peach/40 p-6 sm:p-8">
                    <p className="pixel-badge mb-4 bg-lemon">Selamat datang</p>
                    <p className="max-w-md text-base leading-7 text-ink">
                        Masuk untuk mencatat langganan digitalmu dan melihat tagihan berikutnya dengan lebih rapi.
                    </p>

                    <div className="mt-8 grid gap-3 text-sm">
                        <div className="pixel-card-soft bg-sky/70 p-3">✓ Catat semua langganan di satu tempat</div>
                        <div className="pixel-card-soft bg-mint/70 p-3">✓ Harga jelas dalam Rupiah</div>
                        <div className="pixel-card-soft bg-pink/70 p-3">✓ Ingat tanggal tagihan berikutnya</div>
                    </div>
                </div>

                <div className="pixel-card bg-surface p-6 sm:p-8">
                    <p className="mb-6 text-sm text-ink-muted">Gunakan akun demo atau akun yang sudah kamu punya.</p>

                    <Form<LoginFormData> action="/login" method="post" className="space-y-5">
                        {({ errors, processing }) => (
                            <>
                                <Field label="Email" error={errors.email}>
                                    <input
                                        className="pixel-input"
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        placeholder="nama@email.com"
                                        required
                                    />
                                </Field>

                                <Field label="Kata sandi" error={errors.password}>
                                    <input
                                        className="pixel-input"
                                        type="password"
                                        name="password"
                                        autoComplete="current-password"
                                        placeholder="Masukkan kata sandi"
                                        required
                                    />
                                </Field>

                                <label className="flex items-center gap-3 text-sm font-bold">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="1"
                                        className="h-4 w-4 accent-[#d7c6f3]"
                                    />
                                    Ingat saya
                                </label>

                                <button className="pixel-btn w-full" type="submit" disabled={processing}>
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </AppLayout>
    );
}

function Field({ label, error, children }: { label: string; error?: unknown; children: ReactNode }) {
    return (
        <label className="pixel-label">
            <span>{label}</span>
            {children}
            {error ? <span className="mt-2 block text-sm font-normal text-danger-ink">{errorText(error)}</span> : null}
        </label>
    );
}

function errorText(error: unknown): string {
    return Array.isArray(error) ? error.map(String).join(', ') : String(error);
}
