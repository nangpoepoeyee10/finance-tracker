import { Form, router } from '@inertiajs/react';
import { useState } from 'react';

import Modal from '../../components/Modal';
import AppLayout from '../../layouts/AppLayout';
import type { CategoryItem, TransactionKind } from '../../types';

interface CategoriesIndexProps {
    categories: CategoryItem[];
}

const PRESET_COLORS = [
    '#10b981',
    '#6366f1',
    '#f59e0b',
    '#ef4444',
    '#0ea5e9',
    '#8b5cf6',
    '#ec4899',
    '#64748b',
];

export default function CategoriesIndex({ categories }: CategoriesIndexProps) {
    const [creating, setCreating] = useState(false);
    const [createColor, setCreateColor] = useState('#10b981');
    const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
    const [editColor, setEditColor] = useState('#10b981');

    const expenseCategories = categories.filter((c) => c.kind === 'expense');
    const incomeCategories = categories.filter((c) => c.kind === 'income');

    function openEdit(category: CategoryItem) {
        setEditingCategory(category);
        setEditColor(category.color);
    }

    function handleDelete(category: CategoryItem) {
        const message =
            category.transactionsCount > 0
                ? `Delete "${category.name}"? Your ${category.transactionsCount} existing transaction(s) will stay safe as Uncategorized.`
                : `Delete category "${category.name}"?`;

        if (window.confirm(message)) {
            router.delete(`/categories/${category.id}`);
        }
    }

    function renderGroup(title: string, kind: TransactionKind, items: CategoryItem[]) {
        return (
            <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 tabular-nums">
                        {items.length}
                    </span>
                </div>

                {items.length === 0 ? (
                    <p className="py-8 text-center text-xs text-zinc-400">
                        No {kind} categories yet.
                    </p>
                ) : (
                    <ul className="mt-3 divide-y divide-zinc-100">
                        {items.map((category) => (
                            <li
                                key={category.id}
                                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0 sm:py-2.5"
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-zinc-900">
                                            {category.name}
                                        </p>
                                        <p className="text-[11px] text-zinc-400 tabular-nums">
                                            {category.transactionsCount} tx
                                            {kind === 'expense' &&
                                                ` • ${category.budgetsCount} budgets`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-3.5 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(category)}
                                        className="cursor-pointer py-1 font-medium text-zinc-500 transition hover:text-zinc-900"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(category)}
                                        className="cursor-pointer py-1 font-medium text-rose-500 transition hover:text-rose-700"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        );
    }

    return (
        <AppLayout title="Categories">
            <div className="mb-6 flex items-center justify-between gap-3 sm:mb-7">
                <div className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
                        Categories
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                        Group expenses and income with color tags
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="shrink-0 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                >
                    + Add category
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {renderGroup('Expenses', 'expense', expenseCategories)}
                {renderGroup('Income', 'income', incomeCategories)}
            </div>

            <Modal
                open={creating}
                title="Add category"
                onClose={() => setCreating(false)}
            >
                <Form
                    action="/categories"
                    method="post"
                    resetOnSuccess={['name']}
                    onSuccess={() => setCreating(false)}
                    className="flex flex-col gap-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label
                                    htmlFor="category-name"
                                    className="block text-xs font-medium text-zinc-700"
                                >
                                    Name
                                </label>
                                <input
                                    id="category-name"
                                    name="name"
                                    type="text"
                                    required
                                    autoFocus
                                    placeholder="e.g. Food, Transport, Salary"
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="category-kind"
                                    className="block text-xs font-medium text-zinc-700"
                                >
                                    Type
                                </label>
                                <select
                                    id="category-kind"
                                    name="kind"
                                    defaultValue="expense"
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                >
                                    <option value="expense">Expense</option>
                                    <option value="income">Income</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700">
                                    Color
                                </label>
                                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                    {PRESET_COLORS.map((hex) => (
                                        <button
                                            key={hex}
                                            type="button"
                                            onClick={() => setCreateColor(hex)}
                                            aria-label={`Select color ${hex}`}
                                            className={`h-7 w-7 cursor-pointer rounded-full transition sm:h-6 sm:w-6 ${
                                                createColor === hex
                                                    ? 'ring-2 ring-zinc-900 ring-offset-2'
                                                    : 'opacity-75 hover:opacity-100'
                                            }`}
                                            style={{ backgroundColor: hex }}
                                        />
                                    ))}
                                    <input
                                        name="color"
                                        type="color"
                                        value={createColor}
                                        onChange={(e) => setCreateColor(e.target.value)}
                                        className="h-8 w-10 cursor-pointer rounded border border-zinc-200 bg-white p-0.5 sm:h-7 sm:w-9"
                                    />
                                </div>
                                {errors.color && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.color}</p>
                                )}
                            </div>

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
                                    {processing ? 'Saving...' : 'Create category'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>

            <Modal
                open={editingCategory !== null}
                title="Edit category"
                onClose={() => setEditingCategory(null)}
            >
                {editingCategory && (
                    <Form
                        action={`/categories/${editingCategory.id}`}
                        method="put"
                        onSuccess={() => setEditingCategory(null)}
                        className="flex flex-col gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Name
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        defaultValue={editingCategory.name}
                                        required
                                        autoFocus
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Type
                                    </label>
                                    <select
                                        name="kind"
                                        defaultValue={editingCategory.kind}
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    >
                                        <option value="expense">Expense</option>
                                        <option value="income">Income</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Color
                                    </label>
                                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                        {PRESET_COLORS.map((hex) => (
                                            <button
                                                key={hex}
                                                type="button"
                                                onClick={() => setEditColor(hex)}
                                                aria-label={`Select color ${hex}`}
                                                className={`h-7 w-7 cursor-pointer rounded-full transition sm:h-6 sm:w-6 ${
                                                    editColor === hex
                                                        ? 'ring-2 ring-zinc-900 ring-offset-2'
                                                        : 'opacity-75 hover:opacity-100'
                                                }`}
                                                style={{ backgroundColor: hex }}
                                            />
                                        ))}
                                        <input
                                            name="color"
                                            type="color"
                                            value={editColor}
                                            onChange={(e) => setEditColor(e.target.value)}
                                            className="h-8 w-10 cursor-pointer rounded border border-zinc-200 bg-white p-0.5 sm:h-7 sm:w-9"
                                        />
                                    </div>
                                </div>

                                <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setEditingCategory(null)}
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
