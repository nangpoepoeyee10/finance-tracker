import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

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

            <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 text-slate-900 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <Link
                        href="/"
                        className="mx-auto flex w-fit items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white shadow-xs">
                            ₣
                        </span>
                        <span>Personal Finance &amp; Budget Tracker</span>
                    </Link>

                    <h1 className="mt-6 text-center text-2xl font-semibold tracking-tight text-slate-900">{heading}</h1>
                    <p className="mt-1.5 text-center text-sm text-slate-600">{subtitle}</p>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-8 shadow-sm sm:px-8">
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}
