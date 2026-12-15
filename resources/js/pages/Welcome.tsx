import { Head, Link, usePage } from '@inertiajs/react';

import BrandLogo from '../components/BrandLogo';
import type { SharedProps } from '../types';

interface WelcomeProps {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: WelcomeProps) {
    const { props } = usePage<SharedProps>();
    const user = props.auth.user;

    const highlights = [
        {
            title: 'Multi-Currency Wallets',
            desc: 'Track cash, mobile wallets, and bank accounts in MMK, USD, THB, SGD, and EUR.',
        },
        {
            title: 'Monthly Budget Guardrails',
            desc: 'Set spending limits per category and see clear percentage bars at a glance.',
        },
        {
            title: 'Exact Rust Precision',
            desc: 'Powered by exact Decimal math, strict ownership policies, and instant CSV exports.',
        },
    ];

    return (
        <>
            <Head title="Personal Finance & Budget Tracker" />

            <div className="flex min-h-dvh flex-col justify-between bg-[#FAFAFA] text-zinc-900">
                <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
                    <BrandLogo size="sm" title="Finance Tracker" />

                    <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium sm:gap-2">
                        {user ? (
                            <Link
                                href="/dashboard"
                                className="rounded-lg bg-zinc-900 px-3 py-2 text-white transition hover:bg-zinc-800 sm:px-3.5"
                            >
                                Dashboard &rarr;
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-lg px-2.5 py-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 sm:px-3"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-zinc-900 px-3 py-2 text-white transition hover:bg-zinc-800 sm:px-3.5"
                                >
                                    Get started
                                </Link>
                            </>
                        )}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center sm:px-6 sm:py-16">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Simple personal finance, built on Rust
                    </span>

                    <h1 className="mt-5 text-3xl font-semibold tracking-tight text-zinc-900 sm:mt-6 sm:text-5xl">
                        Calm, clear control over your money.
                    </h1>

                    <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-zinc-500 sm:mt-4 sm:text-base">
                        Know exactly what is in every wallet, where your monthly budget stands, and
                        how your income compares to expenses—without clutter.
                    </p>

                    <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
                        {user ? (
                            <Link
                                href="/dashboard"
                                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white shadow-2xs transition hover:bg-emerald-700 sm:py-2.5"
                            >
                                Open your dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/register"
                                    className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white shadow-2xs transition hover:bg-emerald-700 sm:py-2.5"
                                >
                                    Create free account
                                </Link>
                                <Link
                                    href="/login"
                                    className="rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 sm:py-2.5"
                                >
                                    Sign in
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-3.5 text-left sm:mt-16 sm:grid-cols-3 sm:gap-4">
                        {highlights.map((item) => (
                            <div
                                key={item.title}
                                className="rounded-xl border border-zinc-200/80 bg-white p-4 sm:p-5"
                            >
                                <h2 className="text-sm font-semibold text-zinc-900">
                                    {item.title}
                                </h2>
                                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>

                <footer className="py-5 text-center text-xs text-zinc-400 sm:py-6">
                    Laravel for Rust v{laravelVersion}
                </footer>
            </div>
        </>
    );
}
