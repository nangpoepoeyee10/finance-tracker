import { Link, router, usePage } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import { formatMoney } from '../lib/format';
import type { Currency, SharedProps, TransactionKind } from '../types';

interface CurrencySummary {
    currency: Currency;
    walletsCount: number;
    totalBalance: string;
    monthlyIncome: string;
    monthlyExpense: string;
    monthlyNet: string;
}

interface DashboardBudgetSummary {
    id: number;
    categoryName: string;
    categoryColor: string;
    currency: Currency;
    amount: string;
    spent: string;
    remaining: string;
    percentage: number;
    isOverBudget: boolean;
}

interface RecentTransaction {
    id: number;
    walletName: string;
    currency: Currency;
    categoryName: string | null;
    categoryColor: string | null;
    kind: TransactionKind;
    amount: string;
    note: string | null;
    transactedOn: string;
}

interface DashboardProps {
    selectedMonth: string;
    walletsCount: number;
    categoriesCount: number;
    transactionsCount: number;
    budgetsCount: number;
    currencySummaries: CurrencySummary[];
    budgetSummaries: DashboardBudgetSummary[];
    recentTransactions: RecentTransaction[];
}

function shiftMonth(monthStr: string, offset: number): string {
    const [yearStr = '2026', mStr = '01'] = monthStr.split('-');
    const date = new Date(Number(yearStr), Number(mStr) - 1 + offset, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

export default function Dashboard({
    selectedMonth,
    walletsCount,
    categoriesCount,
    transactionsCount,
    budgetsCount,
    currencySummaries,
    budgetSummaries,
    recentTransactions,
}: DashboardProps) {
    const { props } = usePage<SharedProps>();
    const user = props.auth.user;

    function changeMonth(month: string) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            router.get('/dashboard', { month }, { preserveState: true, replace: true });
        }
    }

    const quickStats = [
        { label: 'Wallets', value: walletsCount, href: '/wallets' },
        { label: 'Categories', value: categoriesCount, href: '/categories' },
        { label: 'Transactions', value: transactionsCount, href: '/transactions' },
        {
            label: 'Monthly Budgets',
            value: budgetsCount,
            href: `/budgets?month=${selectedMonth}`,
        },
    ];

    return (
        <AppLayout title="Dashboard">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                        Welcome{user ? `, ${user.name}` : ''}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Total balances by currency and monthly cashflow for {selectedMonth}.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => changeMonth(shiftMonth(selectedMonth, -1))}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                        &larr; Prev
                    </button>
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => changeMonth(e.target.value)}
                        aria-label="Dashboard month"
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={() => changeMonth(shiftMonth(selectedMonth, 1))}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Next &rarr;
                    </button>
                </div>
            </div>

            {currencySummaries.length === 0 ? (
                <div className="mb-8 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/50 p-8 text-center">
                    <h2 className="text-base font-semibold text-slate-900">Start tracking your finances</h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Create your first wallet (MMK, USD, THB, SGD, or EUR) to see live balances and monthly income
                        vs. expense analytics here.
                    </p>
                    <div className="mt-4 flex justify-center gap-3">
                        <Link
                            href="/wallets"
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
                        >
                            Create first wallet
                        </Link>
                        <Link
                            href="/categories"
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Set up categories
                        </Link>
                    </div>
                </div>
            ) : (
                <section className="mb-8">
                    <h2 className="mb-3 text-sm font-semibold tracking-wide text-slate-500 uppercase">
                        Balances &amp; Monthly Cashflow ({selectedMonth})
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {currencySummaries.map((item) => {
                            const incomeNum = Number(item.monthlyIncome) || 0;
                            const expenseNum = Number(item.monthlyExpense) || 0;
                            const maxFlow = Math.max(incomeNum, expenseNum, 1);
                            const incomePct = Math.round((incomeNum / maxFlow) * 100);
                            const expensePct = Math.round((expenseNum / maxFlow) * 100);
                            const netNegative = item.monthlyNet.startsWith('-');

                            return (
                                <div
                                    key={item.currency}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-700">
                                                {item.currency}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {item.walletsCount} {item.walletsCount === 1 ? 'wallet' : 'wallets'}
                                            </span>
                                        </div>

                                        <p className="mt-4 text-xs font-medium tracking-wide text-slate-500 uppercase">
                                            Total balance
                                        </p>
                                        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                                            {formatMoney(item.totalBalance, item.currency)}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-100 pt-4 text-xs">
                                        <div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>Income</span>
                                                <span className="font-semibold text-emerald-700">
                                                    +{formatMoney(item.monthlyIncome, item.currency)}
                                                </span>
                                            </div>
                                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500"
                                                    style={{ width: `${incomePct}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>Expense</span>
                                                <span className="font-semibold text-rose-600">
                                                    -{formatMoney(item.monthlyExpense, item.currency)}
                                                </span>
                                            </div>
                                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-rose-500"
                                                    style={{ width: `${expensePct}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-1 flex items-center justify-between border-t border-slate-100 pt-2">
                                            <span className="font-medium text-slate-500">Monthly net</span>
                                            <span
                                                className={`font-semibold ${
                                                    netNegative ? 'text-rose-600' : 'text-emerald-700'
                                                }`}
                                            >
                                                {!netNegative && Number(item.monthlyNet) > 0 ? '+' : ''}
                                                {formatMoney(item.monthlyNet, item.currency)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {quickStats.map((card) => (
                    <Link
                        key={card.label}
                        href={card.href}
                        className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-slate-500">{card.label}</p>
                            <span className="text-xs font-medium text-emerald-700">&rarr;</span>
                        </div>
                        <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">{card.value}</p>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">Budget Watch ({selectedMonth})</h2>
                        <Link
                            href={`/budgets?month=${selectedMonth}`}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                            Manage budgets &rarr;
                        </Link>
                    </div>

                    {budgetSummaries.length === 0 ? (
                        <p className="mt-6 text-xs text-slate-500">
                            No monthly budgets configured for {selectedMonth}.
                        </p>
                    ) : (
                        <ul className="mt-4 flex flex-col gap-4">
                            {budgetSummaries.map((b) => {
                                const width = Math.min(Math.max(b.percentage, 0), 100);
                                const barColor = b.isOverBudget
                                    ? 'bg-rose-600'
                                    : b.percentage >= 80
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500';

                                return (
                                    <li key={b.id}>
                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full"
                                                    style={{ backgroundColor: b.categoryColor }}
                                                />
                                                <span className="font-medium text-slate-900">{b.categoryName}</span>
                                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                                    {b.currency}
                                                </span>
                                            </div>
                                            <span
                                                className={`font-semibold ${
                                                    b.isOverBudget ? 'text-rose-600' : 'text-slate-700'
                                                }`}
                                            >
                                                {b.percentage.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${barColor}`}
                                                style={{ width: `${width}%` }}
                                            />
                                        </div>

                                        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                                            <span>
                                                {formatMoney(b.spent, b.currency)} / {formatMoney(b.amount, b.currency)}
                                            </span>
                                            {b.isOverBudget && (
                                                <span className="font-semibold text-rose-600">Over limit</span>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
                        <Link
                            href="/transactions"
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                            View all &rarr;
                        </Link>
                    </div>

                    {recentTransactions.length === 0 ? (
                        <p className="mt-6 text-xs text-slate-500">No transactions recorded yet.</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-slate-100">
                            {recentTransactions.map((tx) => (
                                <li
                                    key={tx.id}
                                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                                >
                                    <div className="flex items-start gap-2.5">
                                        <span
                                            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: tx.categoryColor ?? '#94a3b8',
                                            }}
                                        />
                                        <div>
                                            <p className="text-xs font-medium text-slate-900">
                                                {tx.categoryName ?? 'Uncategorized'}{' '}
                                                <span className="font-normal text-slate-400">
                                                    &bull; {tx.walletName}
                                                </span>
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {tx.transactedOn}
                                                {tx.note ? ` — ${tx.note}` : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 text-xs font-semibold ${
                                            tx.kind === 'income' ? 'text-emerald-700' : 'text-rose-600'
                                        }`}
                                    >
                                        {tx.kind === 'income' ? '+' : '-'}
                                        {formatMoney(tx.amount, tx.currency)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
