import { Form, router } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import type { CategoryItem, TransactionKind } from '../../types';

interface CategoriesIndexProps {
    categories: CategoryItem[];
}

const PRESET_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#ec4899', '#64748b'];

export default function CategoriesIndex({ categories }: CategoriesIndexProps) {
    const [selectedColor, setSelectedColor] = useState('#10b981');
    const [editingId, setEditingId] = useState<number | null>(null);

    const expenseCategories = categories.filter((c) => c.kind === 'expense');
    const incomeCategories = categories.filter((c) => c.kind === 'income');

    function handleDelete(category: CategoryItem) {
        const message =
            category.transactionsCount > 0
                ? `Delete "${category.name}"? Your ${category.transactionsCount} existing transaction(s) will remain safe and become uncategorized.`
                : `Delete category "${category.name}"?`;

        if (window.confirm(message)) {
            router.delete(`/categories/${category.id}`);
        }
    }

    function renderCategoryGroup(title: string, kind: TransactionKind, items: CategoryItem[]) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            kind === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                    >
                        {items.length}
                    </span>
                </div>

                {items.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">No {kind} categories yet.</p>
                ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                        {items.map((category) => {
                            const isEditing = editingId === category.id;

                            return (
                                <li key={category.id} className="py-3 first:pt-0 last:pb-0">
                                    {isEditing ? (
                                        <Form
                                            action={`/categories/${category.id}`}
                                            method="put"
                                            onSuccess={() => setEditingId(null)}
                                            className="flex flex-col gap-3"
                                        >
                                            {({ errors, processing }) => (
                                                <>
                                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                                        <input
                                                            name="name"
                                                            type="text"
                                                            defaultValue={category.name}
                                                            required
                                                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-2"
                                                        />
                                                        <select
                                                            name="kind"
                                                            defaultValue={category.kind}
                                                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                        >
                                                            <option value="expense">Expense</option>
                                                            <option value="income">Income</option>
                                                        </select>
                                                    </div>
                                                    {errors.name && (
                                                        <p className="text-xs text-rose-600">{errors.name}</p>
                                                    )}

                                                    <div className="flex items-center justify-between gap-2">
                                                        <label className="flex items-center gap-2 text-xs text-slate-600">
                                                            <span>Color</span>
                                                            <input
                                                                name="color"
                                                                type="color"
                                                                defaultValue={category.color}
                                                                className="h-7 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                                                            />
                                                        </label>

                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingId(null)}
                                                                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                                            >
                                                                {processing ? 'Saving...' : 'Save'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </Form>
                                    ) : (
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                                                    style={{ backgroundColor: category.color }}
                                                />
                                                <div>
                                                    <p className="text-sm font-medium text-slate-900">
                                                        {category.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {category.transactionsCount} tx
                                                        {kind === 'expense' && ` • ${category.budgetsCount} budget(s)`}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 text-xs">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingId(category.id)}
                                                    className="cursor-pointer font-medium text-slate-700 hover:text-emerald-700"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(category)}
                                                    className="cursor-pointer font-medium text-rose-600 hover:text-rose-700"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        );
    }

    return (
        <AppLayout title="Categories">
            <div className="mb-8">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Categories</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Organize your income and expense records with color-coded categories.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                        <h2 className="text-base font-semibold text-slate-900">Add new category</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Group recurring expenses or income streams cleanly.
                        </p>

                        <Form
                            action="/categories"
                            method="post"
                            resetOnSuccess={['name']}
                            className="mt-5 flex flex-col gap-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="category-name"
                                            className="block text-sm font-medium text-slate-700"
                                        >
                                            Category name
                                        </label>
                                        <input
                                            id="category-name"
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="e.g. Food & Dining, Salary, Transport"
                                            className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="category-kind"
                                            className="block text-sm font-medium text-slate-700"
                                        >
                                            Type
                                        </label>
                                        <select
                                            id="category-kind"
                                            name="kind"
                                            defaultValue="expense"
                                            className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        >
                                            <option value="expense">Expense</option>
                                            <option value="income">Income</option>
                                        </select>
                                        {errors.kind && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.kind}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Badge color</label>
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            {PRESET_COLORS.map((hex) => (
                                                <button
                                                    key={hex}
                                                    type="button"
                                                    onClick={() => setSelectedColor(hex)}
                                                    aria-label={`Select color ${hex}`}
                                                    className={`h-7 w-7 cursor-pointer rounded-full transition ${
                                                        selectedColor === hex
                                                            ? 'ring-2 ring-slate-900 ring-offset-2'
                                                            : 'opacity-80 hover:opacity-100'
                                                    }`}
                                                    style={{ backgroundColor: hex }}
                                                />
                                            ))}
                                            <input
                                                name="color"
                                                type="color"
                                                value={selectedColor}
                                                onChange={(e) => setSelectedColor(e.target.value)}
                                                className="h-8 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                                            />
                                        </div>
                                        {errors.color && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.color}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Saving...' : 'Create category'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </section>

                <section className="flex flex-col gap-6 lg:col-span-2">
                    {renderCategoryGroup('Expense Categories', 'expense', expenseCategories)}
                    {renderCategoryGroup('Income Categories', 'income', incomeCategories)}
                </section>
            </div>
        </AppLayout>
    );
}
