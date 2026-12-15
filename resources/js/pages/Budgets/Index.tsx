import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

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

export default function BudgetsIndex({ budgets, categories, currencies, selectedMonth }: BudgetsIndexProps) {
    const [editingId, setEditingId] = useState<number | null>(null);

    function changeMonth(month: string) {
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            router.get('/budgets', { month }, { preserveState: true, replace: true });
        }
    }

    function handleDelete(budget: BudgetItem) {
        if (window.confirm(`Delete ${budget.month} budget for "${budget.categoryName}" (${budget.currency})?`)) {
            router.delete(`/budgets/${budget.id}`);
        }
    }

    return (
        <AppLayout title="Monthly Budgets">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Monthly Budgets</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Set monthly spending limits per expense category and track usage percentage.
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
                        aria-label="Budget month"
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

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                        <h2 className="text-base font-semibold text-slate-900">Set monthly limit</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Track expenses recorded in matching currency wallets during the month.
                        </p>

                        {categories.length === 0 ? (
                            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                                Create at least one <strong>Expense</strong> category first.{' '}
                                <Link href="/categories" className="font-semibold underline underline-offset-2">
                                    Add category &rarr;
                                </Link>
                            </div>
                        ) : (
                            <Form
                                action="/budgets"
                                method="post"
                                resetOnSuccess={['amount']}
                                className="mt-5 flex flex-col gap-4"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label
                                                htmlFor="budget-category"
                                                className="block text-sm font-medium text-slate-700"
                                            >
                                                Expense category
                                            </label>
                                            <select
                                                id="budget-category"
                                                name="category_id"
                                                defaultValue={categories[0]?.id}
                                                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                            >
                                                {categories.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.category_id && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.category_id}
                                                </p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label
                                                    htmlFor="budget-currency"
                                                    className="block text-sm font-medium text-slate-700"
                                                >
                                                    Currency
                                                </label>
                                                <select
                                                    id="budget-currency"
                                                    name="currency"
                                                    defaultValue="MMK"
                                                    className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                                >
                                                    {currencies.map((code) => (
                                                        <option key={code} value={code}>
                                                            {code}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="budget-month"
                                                    className="block text-sm font-medium text-slate-700"
                                                >
                                                    Month
                                                </label>
                                                <input
                                                    id="budget-month"
                                                    name="month"
                                                    type="month"
                                                    key={selectedMonth}
                                                    defaultValue={selectedMonth}
                                                    required
                                                    className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        {errors.month && (
                                            <p className="text-xs font-medium text-rose-600">{errors.month}</p>
                                        )}

                                        <div>
                                            <label
                                                htmlFor="budget-amount"
                                                className="block text-sm font-medium text-slate-700"
                                            >
                                                Monthly budget limit
                                            </label>
                                            <input
                                                id="budget-amount"
                                                name="amount"
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                required
                                                placeholder="e.g. 300000"
                                                className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                            />
                                            {errors.amount && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {processing ? 'Saving...' : 'Save budget'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        )}
                    </div>
                </section>

                <section className="flex flex-col gap-4 lg:col-span-2">
                    {budgets.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-sm font-medium text-slate-900">No budgets set for {selectedMonth}</p>
                            <p className="mt-1 text-xs text-slate-500">
                                Set a monthly category spending limit on the left to monitor your budget percentage.
                            </p>
                        </div>
                    ) : (
                        budgets.map((budget) => {
                            const isEditing = editingId === budget.id;
                            const barWidth = Math.min(Math.max(budget.percentage, 0), 100);
                            const barColor = budget.isOverBudget
                                ? 'bg-rose-600'
                                : budget.percentage >= 80
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500';
                            const badgeClasses = budget.isOverBudget
                                ? 'bg-rose-50 text-rose-700'
                                : budget.percentage >= 80
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700';

                            const exceededAmount = budget.remaining.startsWith('-')
                                ? budget.remaining.slice(1)
                                : budget.remaining;

                            return (
                                <div
                                    key={budget.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                                >
                                    {isEditing ? (
                                        <Form
                                            action={`/budgets/${budget.id}`}
                                            method="put"
                                            onSuccess={() => setEditingId(null)}
                                            className="flex flex-col gap-3"
                                        >
                                            {({ errors, processing }) => (
                                                <>
                                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                                        <select
                                                            name="category_id"
                                                            defaultValue={budget.categoryId}
                                                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                                                        >
                                                            {categories.map((c) => (
                                                                <option key={c.id} value={c.id}>
                                                                    {c.name}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <select
                                                            name="currency"
                                                            defaultValue={budget.currency}
                                                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                        >
                                                            {currencies.map((code) => (
                                                                <option key={code} value={code}>
                                                                    {code}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <input
                                                            name="month"
                                                            type="month"
                                                            defaultValue={budget.month}
                                                            required
                                                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                        />
                                                    </div>

                                                    <div className="flex items-center justify-between gap-3">
                                                        <input
                                                            name="amount"
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            defaultValue={budget.amount}
                                                            required
                                                            className="w-48 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                        />

                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingId(null)}
                                                                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                                            >
                                                                {processing ? 'Saving...' : 'Save'}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {(errors.category_id || errors.amount || errors.month) && (
                                                        <p className="text-xs text-rose-600">
                                                            {errors.category_id || errors.amount || errors.month}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </Form>
                                    ) : (
                                        <>
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5">
                                                    <span
                                                        className="h-3.5 w-3.5 rounded-full"
                                                        style={{
                                                            backgroundColor: budget.categoryColor,
                                                        }}
                                                    />
                                                    <h3 className="text-base font-semibold text-slate-900">
                                                        {budget.categoryName}
                                                    </h3>
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                                        {budget.currency}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClasses}`}
                                                    >
                                                        {budget.percentage.toFixed(1)}% used
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingId(budget.id)}
                                                        className="cursor-pointer text-xs font-medium text-slate-600 hover:text-emerald-700"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(budget)}
                                                        className="cursor-pointer text-xs font-medium text-rose-600 hover:text-rose-700"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className={`h-full rounded-full transition-all ${barColor}`}
                                                    style={{ width: `${barWidth}%` }}
                                                />
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                                <span>
                                                    Spent:{' '}
                                                    <strong className="font-semibold text-slate-900">
                                                        {formatMoney(budget.spent, budget.currency)}
                                                    </strong>{' '}
                                                    of {formatMoney(budget.amount, budget.currency)}
                                                </span>

                                                {budget.isOverBudget ? (
                                                    <span className="font-semibold text-rose-600">
                                                        Over budget by {formatMoney(exceededAmount, budget.currency)}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">
                                                        Remaining:{' '}
                                                        <strong className="font-medium text-emerald-700">
                                                            {formatMoney(budget.remaining, budget.currency)}
                                                        </strong>
                                                    </span>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
