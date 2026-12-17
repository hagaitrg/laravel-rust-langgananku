import { Form, Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { PixelCalendar, PixelCoin, PixelLogout, PixelSparkle } from '@/components/PixelIcons';
import PixelLogo from '@/components/PixelLogo';

interface Props {
    title: string;
    children: ReactNode;
    showLogout?: boolean;
    actions?: ReactNode;
}

export default function AppLayout({ title, children, showLogout = true, actions }: Props) {
    const { flash, url } = usePage();
    const toast = flash.toast;
    const onDashboard = url.startsWith('/dashboard');
    const onSubscriptions = url.startsWith('/subscriptions');

    return (
        <div className="min-h-screen overflow-x-hidden px-3 py-3 text-ink sm:px-6 sm:py-6">
            <Head title={title} />

            <div className="mx-auto w-full max-w-5xl">
                <header className="pixel-card mb-5 bg-lavender/70 p-4 sm:mb-6 sm:p-5">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                                <Link
                                    href="/dashboard"
                                    className="shrink-0 border-2 border-ink bg-surface p-1 shadow-pixel-sm transition-transform hover:-translate-y-0.5"
                                    aria-label="Ke dashboard LanggananKu"
                                >
                                    <PixelLogo className="h-10 w-10 sm:h-12 sm:w-12" />
                                </Link>
                                <div className="min-w-0">
                                    <Link
                                        href="/dashboard"
                                        className="block font-pixel text-[11px] leading-5 text-ink sm:text-sm"
                                    >
                                        LanggananKu
                                    </Link>
                                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                                        Catat langganan, ingat tagihan, tetap santai.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:justify-end">
                                <span className="pixel-badge bg-lemon">
                                    <PixelSparkle className="h-3 w-3" />
                                    pixel pastel
                                </span>
                                {showLogout ? (
                                    <Form action="/logout" method="post" className="w-full sm:w-auto">
                                        <button type="submit" className="pixel-btn-secondary w-full sm:w-auto">
                                            <PixelLogout className="h-4 w-4" />
                                            Keluar
                                        </button>
                                    </Form>
                                ) : null}
                            </div>
                        </div>

                        <nav className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Navigasi utama">
                            <NavLink href="/dashboard" active={onDashboard} icon={<PixelCoin className="h-4 w-4" />}>
                                Dashboard
                            </NavLink>
                            <NavLink
                                href="/subscriptions"
                                active={onSubscriptions}
                                icon={<PixelCalendar className="h-4 w-4" />}
                            >
                                Langganan
                            </NavLink>
                        </nav>
                    </div>
                </header>

                <main className="min-w-0">
                    {typeof toast === 'string' ? (
                        <div
                            role="status"
                            className="pixel-card-soft animate-pop mb-5 flex items-start gap-3 bg-mint px-4 py-3 text-sm sm:mb-6"
                        >
                            <span className="pixel-badge shrink-0 bg-lemon">OK</span>
                            <p className="min-w-0 pt-0.5 leading-6">{toast}</p>
                        </div>
                    ) : null}

                    <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <p className="mb-2 font-pixel text-[10px] text-ink-muted">LANGGANANKU</p>
                            <h1 className="break-words font-pixel text-base leading-7 sm:text-2xl sm:leading-10">
                                {title}
                            </h1>
                        </div>
                        {actions ? (
                            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                                {actions}
                            </div>
                        ) : null}
                    </div>

                    {children}
                </main>
            </div>
        </div>
    );
}

function NavLink({
    href,
    active,
    icon,
    children,
}: {
    href: string;
    active: boolean;
    icon: ReactNode;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className={`inline-flex min-w-0 items-center justify-center gap-2 border-2 border-ink px-3 py-2 text-sm font-bold shadow-pixel-sm transition-transform hover:-translate-y-0.5 sm:justify-start ${
                active ? 'bg-peach' : 'bg-surface hover:bg-sky/60'
            }`}
        >
            <span className="shrink-0">{icon}</span>
            <span className="truncate">{children}</span>
        </Link>
    );
}
