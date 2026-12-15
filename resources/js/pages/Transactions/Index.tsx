import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import { formatMoney } from '../../lib/format';
import type { CategoryOption, Paginated, TransactionItem, TransactionKind, WalletOption } from '../../types';

interface ActiveFilters {
    search: string;
    kind: TransactionKind | null;
    walletId: number | null;
    categoryId: number | null;
    from: string | null;
    to: string | null;
}

interface TransactionsIndexProps {
    transactions: Paginated<TransactionItem>;
    wallets: WalletOption[];
    categories: CategoryOption[];
    filters: ActiveFilters;
    today: string;
}

export default function TransactionsIndex({
    transactions,
    wallets,
    categories,
    filters,
    today,
}: TransactionsIndexProps) {
    const [formKind, setFormKind] = useState<TransactionKind>('expense');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editKind, setEditKind] = useState<TransactionKind>('expense');

    const [search, setSearch] = useState(filters.search);
    const [filterKind, setFilterKind] = useState<string>(filters.kind ?? '');
    const [filterWallet, setFilterWallet] = useState<string>(filters.walletId ? String(filters.walletId) : '');
    const [filterCategory, setFilterCategory] = useState<string>(filters.categoryId ? String(filters.categoryId) : '');
    const [filterFrom, setFilterFrom] = useState<string>(filters.from ?? '');
    const [filterTo, setFilterTo] = useState<string>(filters.to ?? '');

    const matchingFormCategories = categories.filter((c) => c.kind === formKind);

    const hasActiveFilters = Boolean(
        filters.search || filters.kind || filters.walletId || filters.categoryId || filters.from || filters.to,
    );

    function applyFilters(event: React.FormEvent) {
        event.preventDefault();

        const query: Record<string, string> = {};
        if (search.trim()) query.search = search.trim();
        if (filterKind) query.kind = filterKind;
        if (filterWallet) query.wallet_id = filterWallet;
        if (filterCategory) query.category_id = filterCategory;
        if (filterFrom) query.from = filterFrom;
        if (filterTo) query.to = filterTo;

        router.get('/transactions', query, { preserveState: true, replace: true });
    }

    function resetFilters() {
        setSearch('');
        setFilterKind('');
        setFilterWallet('');
        setFilterCategory('');
        setFilterFrom('');
        setFilterTo('');
        router.get('/transactions');
    }

    function startEdit(tx: TransactionItem) {
        setEditingId(tx.id);
        setEditKind(tx.kind);
    }

    function handleDelete(tx: TransactionItem) {
        if (window.confirm('Delete this transaction? Your wallet balance will update immediately.')) {
            router.delete(`/transactions/${tx.id}`);
        }
    }

    return (
        <AppLayout title="Transactions">
            <div className="mb-8">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Transactions</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Record daily income and expenses, and filter your history by date, wallet, or category.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                        <h2 className="text-base font-semibold text-slate-900">New transaction</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Log an income or expense entry to one of your wallets.
                        </p>

                        {wallets.length === 0 ? (
                            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                                You need at least one wallet before recording transactions.{' '}
                                <Link href="/wallets" className="font-semibold underline underline-offset-2">
                                    Create a wallet &rarr;
                                </Link>
                            </div>
                        ) : (
                            <Form
                                action="/transactions"
                                method="post"
                                resetOnSuccess={['amount', 'note']}
                                className="mt-5 flex flex-col gap-4"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700">Type</label>
                                            <input type="hidden" name="kind" value={formKind} />
                                            <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                                                <button
                                                    type="button"
                                                    onClick={() => setFormKind('expense')}
                                                    className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                                                        formKind === 'expense'
                                                            ? 'bg-white text-rose-700 shadow-2xs'
                                                            : 'text-slate-600 hover:text-slate-900'
                                                    }`}
                                                >
                                                    Expense
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setFormKind('income')}
                                                    className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                                                        formKind === 'income'
                                                            ? 'bg-white text-emerald-700 shadow-2xs'
                                                            : 'text-slate-600 hover:text-slate-900'
                                                    }`}
                                                >
                                                    Income
                                                </button>
                                            </div>
                                            {errors.kind && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">{errors.kind}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="tx-wallet"
                                                className="block text-sm font-medium text-slate-700"
                                            >
                                                Wallet
                                            </label>
                                            <select
                                                id="tx-wallet"
                                                name="wallet_id"
                                                defaultValue={wallets[0]?.id}
                                                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                            >
                                                {wallets.map((w) => (
                                                    <option key={w.id} value={w.id}>
                                                        {w.name} ({w.currency})
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.wallet_id && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.wallet_id}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="tx-category"
                                                className="block text-sm font-medium text-slate-700"
                                            >
                                                Category
                                            </label>
                                            <select
                                                id="tx-category"
                                                name="category_id"
                                                key={formKind}
                                                defaultValue=""
                                                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                            >
                                                <option value="">Uncategorized</option>
                                                {matchingFormCategories.map((c) => (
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
                                                    htmlFor="tx-amount"
                                                    className="block text-sm font-medium text-slate-700"
                                                >
                                                    Amount
                                                </label>
                                                <input
                                                    id="tx-amount"
                                                    name="amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0.01"
                                                    required
                                                    placeholder="0.00"
                                                    className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                                />
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="tx-date"
                                                    className="block text-sm font-medium text-slate-700"
                                                >
                                                    Date
                                                </label>
                                                <input
                                                    id="tx-date"
                                                    name="transacted_on"
                                                    type="date"
                                                    defaultValue={today}
                                                    required
                                                    className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        {errors.amount && (
                                            <p className="text-xs font-medium text-rose-600">{errors.amount}</p>
                                        )}
                                        {errors.transacted_on && (
                                            <p className="text-xs font-medium text-rose-600">{errors.transacted_on}</p>
                                        )}

                                        <div>
                                            <label
                                                htmlFor="tx-note"
                                                className="block text-sm font-medium text-slate-700"
                                            >
                                                Note <span className="font-normal text-slate-400">(optional)</span>
                                            </label>
                                            <input
                                                id="tx-note"
                                                name="note"
                                                type="text"
                                                placeholder="e.g. Lunch with team, Monthly salary"
                                                className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                            />
                                            {errors.note && (
                                                <p className="mt-1 text-xs font-medium text-rose-600">{errors.note}</p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {processing ? 'Saving...' : 'Save transaction'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        )}
                    </div>
                </section>

                <section className="flex flex-col gap-5 lg:col-span-2">
                    <form
                        onSubmit={applyFilters}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                    >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search notes..."
                                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            />

                            <select
                                value={filterKind}
                                onChange={(e) => setFilterKind(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            >
                                <option value="">All types</option>
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>

                            <select
                                value={filterWallet}
                                onChange={(e) => setFilterWallet(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            >
                                <option value="">All wallets</option>
                                {wallets.map((w) => (
                                    <option key={w.id} value={w.id}>
                                        {w.name} ({w.currency})
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            >
                                <option value="">All categories</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.kind})
                                    </option>
                                ))}
                            </select>

                            <input
                                type="date"
                                value={filterFrom}
                                onChange={(e) => setFilterFrom(e.target.value)}
                                aria-label="From date"
                                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            />

                            <input
                                type="date"
                                value={filterTo}
                                onChange={(e) => setFilterTo(e.target.value)}
                                aria-label="To date"
                                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                            />
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <p className="text-xs text-slate-500">Showing {transactions.total} matching record(s)</p>

                            <div className="flex items-center gap-2">
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                    >
                                        Clear
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="cursor-pointer rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                    Filter
                                </button>
                            </div>
                        </div>
                    </form>

                    {transactions.data.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-sm font-medium text-slate-900">No transactions found</p>
                            <p className="mt-1 text-xs text-slate-500">
                                {hasActiveFilters
                                    ? 'Try clearing or adjusting your search filters.'
                                    : 'Record your first income or expense entry on the left.'}
                            </p>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
                            <ul className="divide-y divide-slate-100">
                                {transactions.data.map((tx) => {
                                    const isEditing = editingId === tx.id;
                                    const editCategories = categories.filter((c) => c.kind === editKind);

                                    return (
                                        <li key={tx.id} className="p-4 sm:px-6">
                                            {isEditing ? (
                                                <Form
                                                    action={`/transactions/${tx.id}`}
                                                    method="put"
                                                    onSuccess={() => setEditingId(null)}
                                                    className="flex flex-col gap-3"
                                                >
                                                    {({ errors, processing }) => (
                                                        <>
                                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                                <select
                                                                    name="kind"
                                                                    value={editKind}
                                                                    onChange={(e) =>
                                                                        setEditKind(e.target.value as TransactionKind)
                                                                    }
                                                                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                                >
                                                                    <option value="expense">Expense</option>
                                                                    <option value="income">Income</option>
                                                                </select>

                                                                <select
                                                                    name="wallet_id"
                                                                    defaultValue={tx.walletId}
                                                                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                                >
                                                                    {wallets.map((w) => (
                                                                        <option key={w.id} value={w.id}>
                                                                            {w.name} ({w.currency})
                                                                        </option>
                                                                    ))}
                                                                </select>

                                                                <select
                                                                    name="category_id"
                                                                    key={editKind}
                                                                    defaultValue={
                                                                        tx.kind === editKind && tx.categoryId
                                                                            ? String(tx.categoryId)
                                                                            : ''
                                                                    }
                                                                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                                >
                                                                    <option value="">Uncategorized</option>
                                                                    {editCategories.map((c) => (
                                                                        <option key={c.id} value={c.id}>
                                                                            {c.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                                <input
                                                                    name="amount"
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0.01"
                                                                    defaultValue={tx.amount}
                                                                    required
                                                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                                />
                                                                <input
                                                                    name="transacted_on"
                                                                    type="date"
                                                                    defaultValue={tx.transactedOn}
                                                                    required
                                                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                                />
                                                                <input
                                                                    name="note"
                                                                    type="text"
                                                                    defaultValue={tx.note ?? ''}
                                                                    placeholder="Note"
                                                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                                />
                                                            </div>

                                                            {(errors.amount ||
                                                                errors.category_id ||
                                                                errors.wallet_id) && (
                                                                <p className="text-xs text-rose-600">
                                                                    {errors.amount ||
                                                                        errors.category_id ||
                                                                        errors.wallet_id}
                                                                </p>
                                                            )}

                                                            <div className="flex items-center justify-end gap-2">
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
                                                        </>
                                                    )}
                                                </Form>
                                            ) : (
                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                    <div className="flex items-start gap-3">
                                                        <span
                                                            className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                                                            style={{
                                                                backgroundColor: tx.categoryColor ?? '#94a3b8',
                                                            }}
                                                        />
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-sm font-medium text-slate-900">
                                                                    {tx.categoryName ?? 'Uncategorized'}
                                                                </span>
                                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                                                    {tx.walletName}
                                                                </span>
                                                                <span className="text-xs text-slate-400">
                                                                    {tx.transactedOn}
                                                                </span>
                                                            </div>
                                                            {tx.note && (
                                                                <p className="mt-0.5 text-xs text-slate-500">
                                                                    {tx.note}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                        <span
                                                            className={`text-sm font-semibold ${
                                                                tx.kind === 'income'
                                                                    ? 'text-emerald-700'
                                                                    : 'text-rose-600'
                                                            }`}
                                                        >
                                                            {tx.kind === 'income' ? '+' : '-'}
                                                            {formatMoney(tx.amount, tx.currency)}
                                                        </span>

                                                        <div className="flex items-center gap-2.5 text-xs">
                                                            <button
                                                                type="button"
                                                                onClick={() => startEdit(tx)}
                                                                className="cursor-pointer font-medium text-slate-600 hover:text-emerald-700"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(tx)}
                                                                className="cursor-pointer font-medium text-rose-600 hover:text-rose-700"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>

                            {transactions.last_page > 1 && (
                                <nav className="flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-100 px-4 py-3.5">
                                    {transactions.links.map((link, index) =>
                                        link.url ? (
                                            <Link
                                                key={index}
                                                href={link.url}
                                                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                                                    link.active
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <span
                                                key={index}
                                                className="px-2 py-1 text-xs text-slate-400"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ),
                                    )}
                                </nav>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
