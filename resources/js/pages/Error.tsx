import { Head, Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen items-center justify-center px-6 text-ink">
            <Head title={`Error ${error.status}`} />
            <main className="pixel-card w-full max-w-lg bg-surface p-8 text-center">
                <p className="mx-auto inline-flex border-2 border-ink bg-danger px-3 py-2 font-pixel text-[10px]">
                    ERROR
                </p>
                <p className="mt-6 font-pixel text-3xl leading-10">{error.status}</p>
                <p className="mt-4 text-base text-ink-muted">{error.message}</p>
                <Link href="/" className="pixel-btn mt-8">
                    Kembali ke beranda
                </Link>
            </main>
        </div>
    );
}
