import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import Modal from '../../components/Modal';
import AppLayout from '../../layouts/AppLayout';
import { formatMoney } from '../../lib/format';
import type { BudgetItem, Currency } from '../../types';

interface ExpenseCategoryOption {
    id: number;
    name: string;
    color: string;
}

interface BudgetsIndexProps {
    budgets: BudgetItem[];
    categories: ExpenseCategoryOption[];
    currencies: Currency[];
    selectedMonth: string;
}

function shiftMonth(monthStr: string, offset: number): string {
    const [yearStr = '2026', mStr = '01'] = monthStr.split('-');
    const date = new Date(Number(yearStr), Number(mStr) - 1 + offset, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

export default function BudgetsIndex({
    budgets,
    categories,
    currencies,
    selectedMonth,
}: BudgetsIndexProps) {
    const [creating, setCreating] = useState(false);
    const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);

    function changeMonth(month: string) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            router.get('/budgets', { month }, { preserveState: true, replace: true });
        }
    }

    function handleDelete(budget: BudgetItem) {
        if (
            window.confirm(
                `Delete ${budget.month} budget for "${budget.categoryName}" (${budget.currency})?`,
            )
        ) {
            router.delete(`/budgets/${budget.id}`);
        }
    }

    return (
        <AppLayout title="Budgets">
            <div className="mb-6 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Budgets</h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                        Monthly spending limits for {selectedMonth}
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
                            aria-label="Budget month"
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

                    {categories.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => setCreating(true)}
                            className="shrink-0 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                        >
                            + Add budget
                        </button>
                    ) : (
                        <Link
                            href="/categories"
                            className="shrink-0 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                        >
                            Add category &rarr;
                        </Link>
                    )}
                </div>
            </div>

            {budgets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center sm:p-12">
                    <p className="text-sm font-medium text-zinc-900">
                        No budgets for {selectedMonth}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                        Set a monthly limit on an expense category to track how much you have used.
                    </p>
                    {categories.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setCreating(true)}
                            className="mt-4 cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 sm:py-2"
                        >
                            Set monthly budget
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
                    {budgets.map((budget) => {
                        const barWidth = Math.min(Math.max(budget.percentage, 0), 100);
                        const barColor = budget.isOverBudget
                            ? 'bg-rose-500'
                            : budget.percentage >= 80
                              ? 'bg-amber-500'
                              : 'bg-emerald-500';
                        const exceededAmount = budget.remaining.startsWith('-')
                            ? budget.remaining.slice(1)
                            : budget.remaining;

                        return (
                            <div
                                key={budget.id}
                                className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{ backgroundColor: budget.categoryColor }}
                                        />
                                        <h2 className="truncate text-sm font-semibold text-zinc-900">
                                            {budget.categoryName}
                                        </h2>
                                        <span className="shrink-0 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                                            {budget.currency}
                                        </span>
                                    </div>

                                    <span
                                        className={`shrink-0 text-xs font-semibold tabular-nums ${
                                            budget.isOverBudget
                                                ? 'text-rose-600'
                                                : budget.percentage >= 80
                                                  ? 'text-amber-600'
                                                  : 'text-zinc-600'
                                        }`}
                                    >
                                        {budget.percentage.toFixed(1)}%
                                    </span>
                                </div>

                                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                                    <div
                                        className={`h-full rounded-full transition-all ${barColor}`}
                                        style={{ width: `${barWidth}%` }}
                                    />
                                </div>

                                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs">
                                    <div className="min-w-0 tabular-nums">
                                        <span className="font-medium text-zinc-900">
                                            {formatMoney(budget.spent, budget.currency)}
                                        </span>{' '}
                                        <span className="text-zinc-400">
                                            / {formatMoney(budget.amount, budget.currency)}
                                        </span>
                                        {budget.isOverBudget && (
                                            <span className="ml-1.5 font-medium text-rose-600">
                                                (+{formatMoney(exceededAmount, budget.currency)})
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setEditingBudget(budget)}
                                            className="cursor-pointer py-0.5 font-medium text-zinc-500 hover:text-zinc-900"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(budget)}
                                            className="cursor-pointer py-0.5 font-medium text-rose-500 hover:text-rose-700"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <Modal
                open={creating}
                title="Add monthly budget"
                onClose={() => setCreating(false)}
            >
                <Form
                    action="/budgets"
                    method="post"
                    resetOnSuccess={['amount']}
                    onSuccess={() => setCreating(false)}
                    className="flex flex-col gap-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label className="block text-xs font-medium text-zinc-700">
                                    Expense category
                                </label>
                                <select
                                    name="category_id"
                                    defaultValue={categories[0]?.id}
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Currency
                                    </label>
                                    <select
                                        name="currency"
                                        defaultValue="MMK"
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    >
                                        {currencies.map((code) => (
                                            <option key={code} value={code}>
                                                {code}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Month
                                    </label>
                                    <input
                                        name="month"
                                        type="month"
                                        defaultValue={selectedMonth}
                                        required
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700">
                                    Monthly limit
                                </label>
                                <input
                                    name="amount"
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    autoFocus
                                    placeholder="e.g. 300000"
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                />
                            </div>

                            {(errors.category_id || errors.amount || errors.month) && (
                                <p className="text-xs text-rose-600">
                                    {errors.category_id || errors.amount || errors.month}
                                </p>
                            )}

                            <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setCreating(false)}
                                    className="cursor-pointer rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 sm:py-2"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60 sm:py-2"
                                >
                                    {processing ? 'Saving...' : 'Save budget'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>

            <Modal
                open={editingBudget !== null}
                title="Edit monthly budget"
                onClose={() => setEditingBudget(null)}
            >
                {editingBudget && (
                    <Form
                        action={`/budgets/${editingBudget.id}`}
                        method="put"
                        onSuccess={() => setEditingBudget(null)}
                        className="flex flex-col gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Expense category
                                    </label>
                                    <select
                                        name="category_id"
                                        defaultValue={editingBudget.categoryId}
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    >
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Currency
                                        </label>
                                        <select
                                            name="currency"
                                            defaultValue={editingBudget.currency}
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        >
                                            {currencies.map((code) => (
                                                <option key={code} value={code}>
                                                    {code}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Month
                                        </label>
                                        <input
                                            name="month"
                                            type="month"
                                            defaultValue={editingBudget.month}
                                            required
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Monthly limit
                                    </label>
                                    <input
                                        name="amount"
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        defaultValue={editingBudget.amount}
                                        required
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>

                                {(errors.category_id || errors.amount || errors.month) && (
                                    <p className="text-xs text-rose-600">
                                        {errors.category_id || errors.amount || errors.month}
                                    </p>
                                )}

                                <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setEditingBudget(null)}
                                        className="cursor-pointer rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 sm:py-2"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60 sm:py-2"
                                    >
                                        {processing ? 'Saving...' : 'Save changes'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                )}
            </Modal>
        </AppLayout>
    );
}
