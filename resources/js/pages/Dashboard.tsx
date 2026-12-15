import { Link, usePage } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import type { SharedProps } from '../types';

interface DashboardProps {
    walletsCount: number;
    categoriesCount: number;
    transactionsCount: number;
    budgetsCount: number;
}

export default function Dashboard({ walletsCount, categoriesCount, transactionsCount, budgetsCount }: DashboardProps) {
    const { props } = usePage<SharedProps>();
    const user = props.auth.user;

    const cards = [
        {
            label: 'Wallets',
            value: walletsCount,
            description: 'Multi-currency cash & bank accounts',
            href: '/wallets',
        },
        {
            label: 'Categories',
            value: categoriesCount,
            description: 'Income & expense categories',
            href: '/categories',
        },
        {
            label: 'Transactions',
            value: transactionsCount,
            description: 'Recorded income & expense entries',
            href: null,
        },
        {
            label: 'Monthly Budgets',
            value: budgetsCount,
            description: 'Category spending limits',
            href: null,
        },
    ];

    return (
        <AppLayout title="Dashboard">
            <div className="mb-8">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                    Welcome{user ? `, ${user.name}` : ''}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                    Overview of your personal wallets, categories, transactions, and monthly budgets.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((card) => {
                    const body = (
                        <>
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                                {card.href && (
                                    <span className="text-xs font-medium text-emerald-700">Manage &rarr;</span>
                                )}
                            </div>
                            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{card.value}</p>
                            <p className="mt-1 text-xs text-slate-500">{card.description}</p>
                        </>
                    );

                    return card.href ? (
                        <Link
                            key={card.label}
                            href={card.href}
                            className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
                        >
                            {body}
                        </Link>
                    ) : (
                        <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                            {body}
                        </div>
                    );
                })}
            </div>
        </AppLayout>
    );
}
