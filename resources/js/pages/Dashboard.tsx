import { Link, router } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import { formatMoney } from '../lib/format';
import type { Currency, TransactionKind } from '../types';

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
    currencySummaries,
    budgetSummaries,
    recentTransactions,
}: DashboardProps) {
    function changeMonth(month: string) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            router.get('/dashboard', { month }, { preserveState: true, replace: true });
        }
    }

    return (
        <AppLayout title="Overview">
            <div className="mb-6 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Overview</h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                        Balances and monthly summary for {selectedMonth}
                    </p>
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <div className="inline-flex items-center rounded-xl border border-zinc-200/90 bg-white p-0.5">
                        <button
                            type="button"
                            onClick={() => changeMonth(shiftMonth(selectedMonth, -1))}
                            aria-label="Previous month"
                            className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 sm:py-1"
                        >
                            &lsaquo;
                        </button>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => changeMonth(e.target.value)}
                            aria-label="Dashboard month"
                            className="border-0 bg-transparent px-1.5 py-1 text-xs font-medium text-zinc-800 focus:outline-none sm:px-2"
                        />
                        <button
                            type="button"
                            onClick={() => changeMonth(shiftMonth(selectedMonth, 1))}
                            aria-label="Next month"
                            className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 sm:py-1"
                        >
                            &rsaquo;
                        </button>
                    </div>

                    {walletsCount > 0 && (
                        <Link
                            href="/transactions"
                            className="shrink-0 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                        >
                            + Transaction
                        </Link>
                    )}
                </div>
            </div>

            {currencySummaries.length === 0 ? (
                <div className="mb-7 rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center sm:p-10">
                    <h2 className="text-sm font-semibold text-zinc-900">No wallets set up yet</h2>
                    <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500">
                        Add your first wallet (MMK, USD, THB, SGD, or EUR) and a few categories to
                        start tracking balances and monthly budgets.
                    </p>
                    <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
                        <Link
                            href="/wallets"
                            className="rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 sm:py-2"
                        >
                            Add wallet
                        </Link>
                        <Link
                            href="/categories"
                            className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 sm:py-2"
                        >
                            Add categories
                        </Link>
                    </div>
                </div>
            ) : (
                <section className="mb-6 grid grid-cols-1 gap-3.5 sm:mb-7 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {currencySummaries.map((item) => {
                        const netNegative = item.monthlyNet.startsWith('-');

                        return (
                            <div
                                key={item.currency}
                                className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                                        {item.currency}
                                    </span>
                                    <Link
                                        href="/wallets"
                                        className="text-xs text-zinc-400 transition hover:text-zinc-700"
                                    >
                                        {item.walletsCount}{' '}
                                        {item.walletsCount === 1 ? 'wallet' : 'wallets'} &rarr;
                                    </Link>
                                </div>

                                <p className="mt-3 text-xl font-semibold tracking-tight break-words text-zinc-900 tabular-nums sm:text-2xl">
                                    {formatMoney(item.totalBalance, item.currency)}
                                </p>

                                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-3.5 text-xs">
                                    <div className="min-w-0">
                                        <p className="text-[11px] text-zinc-400">Income</p>
                                        <p className="mt-0.5 truncate font-medium text-emerald-700 tabular-nums">
                                            +{item.monthlyIncome}
                                        </p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] text-zinc-400">Expense</p>
                                        <p className="mt-0.5 truncate font-medium text-rose-600 tabular-nums">
                                            -{item.monthlyExpense}
                                        </p>
                                    </div>
                                    <div className="min-w-0 text-right">
                                        <p className="text-[11px] text-zinc-400">Net</p>
                                        <p
                                            className={`mt-0.5 truncate font-semibold tabular-nums ${
                                                netNegative ? 'text-rose-600' : 'text-zinc-900'
                                            }`}
                                        >
                                            {!netNegative && Number(item.monthlyNet) > 0 ? '+' : ''}
                                            {item.monthlyNet}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}

            <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-zinc-900">Monthly Budgets</h2>
                        <Link
                            href={`/budgets?month=${selectedMonth}`}
                            className="text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
                        >
                            Manage &rarr;
                        </Link>
                    </div>

                    {budgetSummaries.length === 0 ? (
                        <div className="py-8 text-center sm:py-10">
                            <p className="text-xs text-zinc-400">
                                No budgets set for {selectedMonth}.
                            </p>
                            <Link
                                href={`/budgets?month=${selectedMonth}`}
                                className="mt-2 inline-block text-xs font-medium text-zinc-900 underline underline-offset-4"
                            >
                                Set a monthly budget
                            </Link>
                        </div>
                    ) : (
                        <ul className="mt-4 flex flex-col gap-4">
                            {budgetSummaries.map((b) => {
                                const width = Math.min(Math.max(b.percentage, 0), 100);
                                const barColor = b.isOverBudget
                                    ? 'bg-rose-500'
                                    : b.percentage >= 80
                                      ? 'bg-amber-500'
                                      : 'bg-emerald-500';

                                return (
                                    <li key={b.id}>
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span
                                                    className="h-2 w-2 shrink-0 rounded-full"
                                                    style={{ backgroundColor: b.categoryColor }}
                                                />
                                                <span className="truncate font-medium text-zinc-800">
                                                    {b.categoryName}
                                                </span>
                                                <span className="shrink-0 text-[11px] text-zinc-400">
                                                    {b.currency}
                                                </span>
                                            </div>
                                            <span
                                                className={`shrink-0 font-medium tabular-nums ${
                                                    b.isOverBudget
                                                        ? 'text-rose-600'
                                                        : 'text-zinc-600'
                                                }`}
                                            >
                                                {b.percentage.toFixed(0)}%
                                            </span>
                                        </div>

                                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                                            <div
                                                className={`h-full rounded-full ${barColor}`}
                                                style={{ width: `${width}%` }}
                                            />
                                        </div>

                                        <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
                                            {formatMoney(b.spent, b.currency)} of{' '}
                                            {formatMoney(b.amount, b.currency)}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-zinc-900">Recent Activity</h2>
                        <Link
                            href="/transactions"
                            className="text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
                        >
                            View all &rarr;
                        </Link>
                    </div>

                    {recentTransactions.length === 0 ? (
                        <div className="py-8 text-center sm:py-10">
                            <p className="text-xs text-zinc-400">No transactions recorded yet.</p>
                        </div>
                    ) : (
                        <ul className="mt-3 divide-y divide-zinc-100">
                            {recentTransactions.map((tx) => (
                                <li
                                    key={tx.id}
                                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                                >
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className="h-2 w-2 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: tx.categoryColor ?? '#a1a1aa',
                                            }}
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-medium text-zinc-800">
                                                {tx.note || tx.categoryName || 'Uncategorized'}
                                            </p>
                                            <p className="truncate text-[11px] text-zinc-400">
                                                {tx.walletName} &bull; {tx.transactedOn}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 text-xs font-semibold tabular-nums ${
                                            tx.kind === 'income'
                                                ? 'text-emerald-700'
                                                : 'text-zinc-900'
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
