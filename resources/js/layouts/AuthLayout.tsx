import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import BrandLogo from '../components/BrandLogo';

interface AuthLayoutProps {
    title: string;
    heading: string;
    subtitle: string;
    children: ReactNode;
}

export default function AuthLayout({ title, heading, subtitle, children }: AuthLayoutProps) {
    return (
        <>
            <Head title={title} />

            <div className="flex min-h-dvh flex-col justify-center bg-[#FAFAFA] px-4 py-8 text-zinc-900 sm:py-12">
                <div className="mx-auto w-full max-w-sm">
                    <div className="flex flex-col items-center text-center">
                        <Link href="/" className="inline-flex items-center">
                            <BrandLogo size="md" showText={false} />
                        </Link>
                        <h1 className="mt-4 text-xl font-semibold tracking-tight text-zinc-900 sm:mt-5">
                            {heading}
                        </h1>
                        <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
                    </div>

                    <div className="mt-6 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-2xs sm:mt-7 sm:p-7">
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}
