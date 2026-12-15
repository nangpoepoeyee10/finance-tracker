import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import BrandLogo from '../components/BrandLogo';
import type { SharedProps } from '../types';

interface AppLayoutProps {
    title: string;
    children: ReactNode;
}

function NavIcon({ name }: { name: string }) {
    switch (name) {
        case 'Overview':
            return (
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                    <rect
                        x="3"
                        y="3"
                        width="6"
                        height="6"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <rect
                        x="11"
                        y="3"
                        width="6"
                        height="6"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <rect
                        x="3"
                        y="11"
                        width="6"
                        height="6"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <rect
                        x="11"
                        y="11"
                        width="6"
                        height="6"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                </svg>
            );
        case 'Transactions':
            return (
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                    <path
                        d="M4 6.5H16M4 6.5L7 3.5M4 6.5L7 9.5M16 13.5H4M16 13.5L13 10.5M16 13.5L13 16.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'Budgets':
            return (
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                    <path
                        d="M4 15.5V10.5M10 15.5V5.5M16 15.5V8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                </svg>
            );
        case 'Wallets':
            return (
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                    <rect
                        x="2.75"
                        y="4.75"
                        width="14.5"
                        height="11"
                        rx="2.25"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <path
                        d="M13 10.25H17.25"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                    />
                </svg>
            );
        default:
            return (
                <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                    <path
                        d="M3.5 10.2V4.5H9.2L16.2 11.5L10.5 17.2L3.5 10.2Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                    <circle cx="6.8" cy="7.5" r="1" fill="currentColor" />
                </svg>
            );
    }
}

export default function AppLayout({ title, children }: AppLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const user = props.auth.user;
    const initial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

    const navLinks = [
        { href: '/dashboard', label: 'Overview' },
        { href: '/transactions', label: 'Transactions' },
        { href: '/budgets', label: 'Budgets' },
        { href: '/wallets', label: 'Wallets' },
        { href: '/categories', label: 'Categories' },
    ];

    return (
        <>
            <Head title={title} />

            <div className="min-h-dvh bg-[#FAFAFA] text-zinc-900">
                <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
                    <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
                        <div className="flex items-center gap-6">
                            <Link href="/dashboard" className="flex shrink-0 items-center">
                                <BrandLogo size="sm" title="Finance Tracker" />
                            </Link>

                            <nav className="hidden items-center gap-1 text-[13px] md:flex">
                                {navLinks.map((item) => {
                                    const active = url.startsWith(item.href);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`rounded-lg px-2.5 py-1.5 font-medium transition ${
                                                active
                                                    ? 'bg-zinc-900 text-white'
                                                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                            {user && (
                                <div className="flex items-center gap-2">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
                                        {initial}
                                    </span>
                                    <span className="hidden max-w-[130px] truncate text-xs font-medium text-zinc-700 sm:inline">
                                        {user.name}
                                    </span>
                                </div>
                            )}

                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="cursor-pointer rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 sm:border-0 sm:bg-transparent"
                            >
                                Log out
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-10">
                    {props.status && (
                        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-2.5 text-xs font-medium text-emerald-800">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                            <span>{props.status}</span>
                        </div>
                    )}

                    {children}
                </main>

                <nav
                    aria-label="Mobile navigation"
                    className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
                >
                    <div className="grid grid-cols-5">
                        {navLinks.map((item) => {
                            const active = url.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition ${
                                        active
                                            ? 'text-emerald-700'
                                            : 'text-zinc-400 hover:text-zinc-700'
                                    }`}
                                >
                                    <NavIcon name={item.label} />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </nav>
            </div>
        </>
    );
}
