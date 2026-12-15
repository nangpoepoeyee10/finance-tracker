import { Head, Link, usePage } from '@inertiajs/react';

import type { SharedProps } from '../types';

interface WelcomeProps {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: WelcomeProps) {
    const { props } = usePage<SharedProps>();
    const user = props.auth.user;

    return (
        <>
            <Head title="Personal Finance & Budget Tracker" />

            <div className="flex min-h-screen flex-col justify-between bg-slate-50 text-slate-900">
                <header className="border-b border-slate-200/80 bg-white">
                    <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                        <div className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
                                ₣
                            </span>
                            <span>Personal Finance &amp; Budget Tracker</span>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            {user ? (
                                <Link
                                    href="/dashboard"
                                    className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-xl px-3.5 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
                                    >
                                        Sign in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
                                    >
                                        Create account
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
                        Built with Rust &amp; Inertia React
                    </span>

                    <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                        Track every wallet, currency, and monthly budget with precision.
                    </h1>

                    <p className="mt-4 max-w-xl text-base text-slate-600">
                        Manage multi-currency wallets (MMK, USD, THB, SGD, EUR), organize income and expenses by
                        category, and keep monthly spending on target—powered by exact Rust Decimal arithmetic.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        {user ? (
                            <Link
                                href="/dashboard"
                                className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                            >
                                Open Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/register"
                                    className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                                >
                                    Get started free
                                </Link>
                                <Link
                                    href="/login"
                                    className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Sign in to your account
                                </Link>
                            </>
                        )}
                    </div>
                </main>

                <footer className="border-t border-slate-200/80 bg-white py-5 text-center text-xs text-slate-500">
                    Powered by Laravel for Rust v{laravelVersion}
                </footer>
            </div>
        </>
    );
}
