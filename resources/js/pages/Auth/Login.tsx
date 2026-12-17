import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { PixelSparkle } from '@/components/PixelIcons';
import AppLayout from '@/layouts/AppLayout';

interface LoginFormData {
    email: string;
    password: string;
    remember: string;
}

export default function Login() {
    return (
        <AppLayout title="Masuk" showLogout={false}>
            <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6">
                <div className="pixel-card relative overflow-hidden bg-peach/45 p-5 sm:p-8">
                    <div className="pixel-sparkle animate-floaty right-5 top-5 hidden bg-sky sm:block" />
                    <p className="pixel-badge mb-4 bg-lemon">
                        <PixelSparkle className="h-3 w-3" />
                        Selamat datang
                    </p>
                    <h2 className="max-w-sm font-pixel text-sm leading-7 sm:text-lg">Kelola langganan tanpa pusing.</h2>
                    <p className="mt-4 max-w-md text-sm leading-7 text-ink-muted sm:text-base">
                        Masuk untuk mencatat layanan digitalmu, lihat tagihan berikutnya, dan jaga pengeluaran tetap
                        terkendali.
                    </p>

                    <div className="mt-8 grid gap-3 text-sm">
                        <div className="pixel-card-soft pixel-hover bg-sky/70 p-3">
                            <span className="font-bold">📦 Semua langganan rapi</span>
                            <p className="mt-1 text-ink-muted">Satu tempat untuk semua layananmu.</p>
                        </div>
                        <div className="pixel-card-soft pixel-hover bg-mint/70 p-3">
                            <span className="font-bold">💰 Harga jelas</span>
                            <p className="mt-1 text-ink-muted">Nominal ditampilkan dalam Rupiah.</p>
                        </div>
                        <div className="pixel-card-soft pixel-hover bg-pink/70 p-3">
                            <span className="font-bold">🔔 Ingat tagihan</span>
                            <p className="mt-1 text-ink-muted">Tanggal tagihan berikutnya sudah dihitung otomatis.</p>
                        </div>
                    </div>
                </div>

                <div className="pixel-card bg-surface p-5 sm:p-8">
                    <p className="pixel-badge mb-4 bg-lavender/70">Akun kamu</p>
                    <p className="mb-6 text-sm leading-6 text-ink-muted">
                        Masukkan email dan kata sandi. Pakai akun demo kalau kamu sedang coba-coba.
                    </p>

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
                                    Ingat saya di perangkat ini
                                </label>

                                <button className="pixel-btn w-full" type="submit" disabled={processing}>
                                    {processing ? 'Memproses...' : 'Masuk ke dashboard'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-5 text-sm text-ink-muted">
                        Belum ada akun? Minta akun demo ke admin, lalu masuk dari{' '}
                        <Link href="/login" className="pixel-link font-bold">
                            halaman ini
                        </Link>
                        .
                    </p>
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
