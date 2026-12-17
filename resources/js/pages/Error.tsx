import { Head, Link } from '@inertiajs/react';

import { PixelArrowLeft } from '@/components/PixelIcons';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen items-center justify-center overflow-x-hidden px-4 py-6 text-ink sm:px-6">
            <Head title={`Error ${error.status}`} />
            <main className="pixel-card w-full max-w-lg bg-surface p-6 text-center sm:p-8">
                <p className="mx-auto inline-flex border-2 border-ink bg-danger px-3 py-2 font-pixel text-[10px]">
                    UPS!
                </p>
                <p className="mt-6 font-pixel text-2xl leading-9 sm:text-3xl sm:leading-10">{error.status}</p>
                <p className="mt-4 break-words text-sm leading-7 text-ink-muted sm:text-base">{error.message}</p>
                <p className="mt-2 text-sm text-ink-muted">Tenang, kamu bisa kembali ke halaman utama.</p>
                <Link href="/" className="pixel-btn mt-8 w-full sm:w-auto">
                    <PixelArrowLeft className="h-4 w-4" />
                    Kembali ke beranda
                </Link>
            </main>
        </div>
    );
}
