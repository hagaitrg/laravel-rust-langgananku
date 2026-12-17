import { Head, Link } from '@inertiajs/react';

import { PixelCalendar, PixelCoin, PixelSparkle } from '@/components/PixelIcons';
import PixelLogo from '@/components/PixelLogo';

interface Props {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
    return (
        <div className="min-h-screen overflow-x-hidden px-3 py-4 text-ink sm:px-6 sm:py-6">
            <Head title="Selamat Datang" />

            <div className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-5xl items-center">
                <div className="grid w-full gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6">
                    <section className="pixel-card relative overflow-hidden bg-lavender/50 p-5 sm:p-8 lg:p-10">
                        <div className="pixel-sparkle animate-floaty right-4 top-4 hidden bg-lemon sm:block" />
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                            <div className="border-2 border-ink bg-surface p-1 shadow-pixel-sm">
                                <PixelLogo className="h-12 w-12 sm:h-14 sm:w-14" />
                            </div>
                            <p className="pixel-badge bg-lemon">
                                <PixelSparkle className="h-3 w-3" />
                                LanggananKu
                            </p>
                        </div>
                        <h1 className="max-w-xl font-pixel text-lg leading-8 sm:text-2xl sm:leading-[2.8rem] lg:text-3xl lg:leading-[3rem]">
                            Semua langgananmu, rapi dalam satu tempat.
                        </h1>
                        <p className="mt-5 max-w-xl text-sm leading-7 text-ink-muted sm:mt-6 sm:text-base">
                            Catat layanan bulanan dan tahunan, pantau tagihan berikutnya, dan bikin pengeluaran lebih
                            terkontrol.
                        </p>

                        <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
                            <Link href="/login" className="pixel-btn w-full sm:w-auto">
                                Masuk
                            </Link>
                            <Link href="/subscriptions" className="pixel-btn-secondary w-full sm:w-auto">
                                Lihat langganan
                            </Link>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-2">
                            <span className="pixel-chip bg-surface/80">
                                <PixelCoin className="h-4 w-4 text-ink-muted" /> Rupiah jelas
                            </span>
                            <span className="pixel-chip bg-surface/80">
                                <PixelCalendar className="h-4 w-4 text-ink-muted" /> Tagihan terjadwal
                            </span>
                        </div>

                        <p className="mt-8 text-sm text-ink-muted">Dibuat dengan Laravel for Rust v{laravelVersion}</p>
                    </section>

                    <section className="pixel-card bg-surface p-5 sm:p-8">
                        <p className="font-pixel text-[10px] leading-5 text-ink-muted">KENAPA ENAK DIPAKAI?</p>
                        <div className="mt-5 grid gap-4">
                            <Feature
                                color="bg-sky/70"
                                title="Mudah dicatat"
                                text="Simpan nama, harga, siklus, dan tanggal mulai tanpa ribet."
                            />
                            <Feature
                                color="bg-mint/70"
                                title="Tagihan terpantau"
                                text="Tanggal tagihan berikutnya dihitung otomatis."
                            />
                            <Feature
                                color="bg-peach/70"
                                title="Milikmu sendiri"
                                text="Setiap langganan hanya bisa diakses oleh pemiliknya."
                            />
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

function Feature({ color, title, text }: { color: string; title: string; text: string }) {
    return (
        <div className={`pixel-card-soft pixel-hover p-4 ${color}`}>
            <p className="font-bold text-ink">{title}</p>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p>
        </div>
    );
}
