import { Head, Link } from '@inertiajs/react';

interface Props {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
    return (
        <div className="min-h-screen px-4 py-6 text-ink sm:px-6">
            <Head title="Selamat Datang" />

            <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl items-center">
                <div className="grid w-full gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <section className="pixel-card bg-lavender/50 p-6 sm:p-10">
                        <p className="pixel-badge mb-5 bg-lemon">LanggananKu</p>
                        <h1 className="max-w-xl font-pixel text-xl leading-9 sm:text-3xl sm:leading-[3rem]">
                            Semua langgananmu, rapi dalam satu tempat.
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-ink-muted">
                            Catat layanan bulanan dan tahunan, pantau tagihan berikutnya, dan jangan sampai lupa bayar.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href="/login" className="pixel-btn">
                                Masuk
                            </Link>
                            <Link href="/subscriptions" className="pixel-btn-secondary">
                                Lihat langganan
                            </Link>
                        </div>

                        <p className="mt-8 text-sm text-ink-muted">Dibuat dengan Laravel for Rust v{laravelVersion}</p>
                    </section>

                    <section className="pixel-card bg-surface p-6 sm:p-8">
                        <p className="font-pixel text-[10px] leading-5 text-ink-muted">KENAPA PAKAI INI?</p>
                        <div className="mt-5 grid gap-4">
                            <Feature
                                color="bg-sky/70"
                                title="Mudah dicatat"
                                text="Simpan nama, harga, siklus, dan tanggal mulai."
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
        <div className={`pixel-card-soft p-4 ${color}`}>
            <p className="font-bold text-ink">{title}</p>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{text}</p>
        </div>
    );
}
