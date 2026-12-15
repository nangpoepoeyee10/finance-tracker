import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '../types';

interface AppLayoutProps {
    title: string;
    children: ReactNode;
}

export default function AppLayout({ title, children }: AppLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const user = props.auth.user;

    const navLinks = [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/wallets', label: 'Wallets' },
        { href: '/categories', label: 'Categories' },
    ];

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-slate-50 text-slate-900">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-6 sm:gap-8">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900"
                            >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
                                    ₣
                                </span>
                                <span className="hidden sm:inline">Finance Tracker</span>
                            </Link>

                            <nav className="flex items-center gap-1 text-sm">
                                {navLinks.map((item) => {
                                    const active = url.startsWith(item.href);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`rounded-lg px-3 py-1.5 font-medium transition ${
                                                active
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    );
                                })}
                                <span className="hidden rounded-lg px-3 py-1.5 text-slate-400 md:inline">
                                    Transactions
                                </span>
                                <span className="hidden rounded-lg px-3 py-1.5 text-slate-400 md:inline">Budgets</span>
                            </nav>
                        </div>

                        <div className="flex items-center gap-4">
                            {user && (
                                <div className="hidden text-right sm:block">
                                    <p className="text-sm font-medium text-slate-900">{user.name}</p>
                                    <p className="text-xs text-slate-500">{user.email}</p>
                                </div>
                            )}

                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                            >
                                Log out
                            </Link>
                        </div>
                    </div>
                </header>

                {props.status && (
                    <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            {props.status}
                        </div>
                    </div>
                )}

                <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
            </div>
        </>
    );
}
