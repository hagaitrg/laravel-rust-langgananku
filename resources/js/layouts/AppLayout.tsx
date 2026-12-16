import { Form, Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { PixelLogout } from '@/components/PixelIcons';

interface Props {
    title: string;
    children: ReactNode;
    showLogout?: boolean;
    actions?: ReactNode;
}

export default function AppLayout({ title, children, showLogout = true, actions }: Props) {
    const { flash } = usePage();
    const toast = flash.toast;

    return (
        <div className="min-h-screen px-4 py-4 text-ink sm:px-6 sm:py-6">
            <Head title={title} />

            <div className="mx-auto w-full max-w-5xl">
                <header className="pixel-card mb-6 bg-lavender/70 p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-lemon shadow-pixel-sm">
                                <span className="font-pixel text-[10px]">LK</span>
                            </div>
                            <div>
                                <Link
                                    href="/subscriptions"
                                    className="font-pixel text-xs leading-5 text-ink sm:text-sm"
                                >
                                    LanggananKu
                                </Link>
                                <p className="mt-2 text-sm text-ink-muted">Catat langganan, ingat tagihan.</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="pixel-badge bg-sky">pixel pastel</span>
                            {showLogout ? (
                                <Form action="/logout" method="post">
                                    <button type="submit" className="pixel-btn-secondary">
                                        <PixelLogout className="h-4 w-4" />
                                        Keluar
                                    </button>
                                </Form>
                            ) : null}
                        </div>
                    </div>
                </header>

                <main>
                    {typeof toast === 'string' ? (
                        <div
                            role="status"
                            className="pixel-card-soft mb-6 flex items-start gap-3 bg-mint px-4 py-3 text-sm"
                        >
                            <span className="pixel-badge bg-lemon">OK</span>
                            <p className="pt-0.5">{toast}</p>
                        </div>
                    ) : null}

                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="mb-2 font-pixel text-[10px] text-ink-muted">LANGGANANKU</p>
                            <h1 className="font-pixel text-lg leading-8 sm:text-2xl sm:leading-10">{title}</h1>
                        </div>
                        {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
                    </div>

                    {children}
                </main>
            </div>
        </div>
    );
}
