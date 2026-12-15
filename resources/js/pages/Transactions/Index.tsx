import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import Modal from '../../components/Modal';
import AppLayout from '../../layouts/AppLayout';
import { formatMoney } from '../../lib/format';
import type {
    CategoryOption,
    Paginated,
    TransactionItem,
    TransactionKind,
    WalletOption,
} from '../../types';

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
    const [creating, setCreating] = useState(false);
    const [formKind, setFormKind] = useState<TransactionKind>('expense');
    const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
    const [editKind, setEditKind] = useState<TransactionKind>('expense');

    const extraFilterCount = [
        filters.walletId,
        filters.categoryId,
        filters.from,
        filters.to,
    ].filter(Boolean).length;
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(extraFilterCount > 0);

    const [search, setSearch] = useState(filters.search);
    const [filterKind, setFilterKind] = useState<string>(filters.kind ?? '');
    const [filterWallet, setFilterWallet] = useState<string>(
        filters.walletId ? String(filters.walletId) : '',
    );
    const [filterCategory, setFilterCategory] = useState<string>(
        filters.categoryId ? String(filters.categoryId) : '',
    );
    const [filterFrom, setFilterFrom] = useState<string>(filters.from ?? '');
    const [filterTo, setFilterTo] = useState<string>(filters.to ?? '');

    const matchingCreateCategories = categories.filter((c) => c.kind === formKind);
    const matchingEditCategories = categories.filter((c) => c.kind === editKind);

    const hasActiveFilters = Boolean(
        filters.search ||
            filters.kind ||
            filters.walletId ||
            filters.categoryId ||
            filters.from ||
            filters.to,
    );

    const exportParams = new URLSearchParams();
    if (filters.search) exportParams.set('search', filters.search);
    if (filters.kind) exportParams.set('kind', filters.kind);
    if (filters.walletId) exportParams.set('wallet_id', String(filters.walletId));
    if (filters.categoryId) exportParams.set('category_id', String(filters.categoryId));
    if (filters.from) exportParams.set('from', filters.from);
    if (filters.to) exportParams.set('to', filters.to);
    const exportQuery = exportParams.toString();
    const exportHref = exportQuery ? `/transactions/export?${exportQuery}` : '/transactions/export';

    function pushFilters(overrides?: Partial<Record<string, string>>) {
        const next = {
            search: search.trim(),
            kind: filterKind,
            wallet_id: filterWallet,
            category_id: filterCategory,
            from: filterFrom,
            to: filterTo,
            ...overrides,
        };

        const query: Record<string, string> = {};
        if (next.search) query.search = next.search;
        if (next.kind) query.kind = next.kind;
        if (next.wallet_id) query.wallet_id = next.wallet_id;
        if (next.category_id) query.category_id = next.category_id;
        if (next.from) query.from = next.from;
        if (next.to) query.to = next.to;

        router.get('/transactions', query, { preserveState: true, replace: true });
    }

    function applyFilters(event: React.FormEvent) {
        event.preventDefault();
        pushFilters();
    }

    function selectKindTab(kind: string) {
        setFilterKind(kind);
        pushFilters({ kind });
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

    function openEdit(tx: TransactionItem) {
        setEditingTx(tx);
        setEditKind(tx.kind);
    }

    function handleDelete(tx: TransactionItem) {
        if (window.confirm('Delete this transaction?')) {
            router.delete(`/transactions/${tx.id}`);
        }
    }

    return (
        <AppLayout title="Transactions">
            <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
                        Transactions
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                        {transactions.total} {transactions.total === 1 ? 'entry' : 'entries'}
                        {hasActiveFilters ? ' matching filters' : ' recorded'}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <a
                        href={exportHref}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-900 sm:flex-initial"
                    >
                        <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 text-zinc-500">
                            <path
                                d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <span>Export CSV</span>
                    </a>

                    {wallets.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => setCreating(true)}
                            className="flex-1 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800 sm:flex-initial"
                        >
                            + Add transaction
                        </button>
                    ) : (
                        <Link
                            href="/wallets"
                            className="flex-1 rounded-xl bg-zinc-900 px-3.5 py-2 text-center text-xs font-medium text-white hover:bg-zinc-800 sm:flex-initial"
                        >
                            Create wallet first &rarr;
                        </Link>
                    )}
                </div>
            </div>

            <form
                onSubmit={applyFilters}
                className="mb-5 rounded-2xl border border-zinc-200/80 bg-white p-3 sm:p-3.5"
            >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="grid grid-cols-3 rounded-xl bg-zinc-100 p-0.5 text-xs sm:inline-flex">
                        {[
                            { value: '', label: 'All' },
                            { value: 'expense', label: 'Expense' },
                            { value: 'income', label: 'Income' },
                        ].map((tab) => (
                            <button
                                key={tab.label}
                                type="button"
                                onClick={() => selectKindTab(tab.value)}
                                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-medium transition sm:py-1 ${
                                    filterKind === tab.value
                                        ? 'bg-white text-zinc-900 shadow-2xs'
                                        : 'text-zinc-500 hover:text-zinc-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 sm:min-w-[160px] sm:flex-1">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search note..."
                            className="min-w-0 flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none sm:py-1.5 sm:text-xs"
                        />

                        <button
                            type="button"
                            onClick={() => setMobileFiltersOpen((v) => !v)}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 sm:hidden"
                        >
                            <span>Filters</span>
                            {extraFilterCount > 0 && (
                                <span className="rounded-full bg-zinc-900 px-1.5 py-0.2 text-[10px] text-white">
                                    {extraFilterCount}
                                </span>
                            )}
                        </button>
                    </div>

                    <div
                        className={`${
                            mobileFiltersOpen ? 'grid' : 'hidden'
                        } grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center`}
                    >
                        <select
                            value={filterWallet}
                            onChange={(e) => {
                                setFilterWallet(e.target.value);
                                pushFilters({ wallet_id: e.target.value });
                            }}
                            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-sm text-zinc-700 focus:border-zinc-900 focus:outline-none sm:py-1.5 sm:text-xs"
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
                            onChange={(e) => {
                                setFilterCategory(e.target.value);
                                pushFilters({ category_id: e.target.value });
                            }}
                            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-sm text-zinc-700 focus:border-zinc-900 focus:outline-none sm:py-1.5 sm:text-xs"
                        >
                            <option value="">All categories</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>

                        <input
                            type="date"
                            value={filterFrom}
                            onChange={(e) => {
                                setFilterFrom(e.target.value);
                                pushFilters({ from: e.target.value });
                            }}
                            aria-label="From date"
                            className="rounded-xl border border-zinc-200 px-2.5 py-2 text-sm text-zinc-700 focus:border-zinc-900 focus:outline-none sm:py-1.5 sm:text-xs"
                        />

                        <input
                            type="date"
                            value={filterTo}
                            onChange={(e) => {
                                setFilterTo(e.target.value);
                                pushFilters({ to: e.target.value });
                            }}
                            aria-label="To date"
                            className="rounded-xl border border-zinc-200 px-2.5 py-2 text-sm text-zinc-700 focus:border-zinc-900 focus:outline-none sm:py-1.5 sm:text-xs"
                        />
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="cursor-pointer self-end rounded-xl px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 sm:self-auto"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </form>

            {transactions.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center sm:p-12">
                    <p className="text-sm font-medium text-zinc-900">No transactions found</p>
                    <p className="mt-1 text-xs text-zinc-500">
                        {hasActiveFilters
                            ? 'Try resetting your filters above.'
                            : 'Add your first income or expense entry to get started.'}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white">
                    <ul className="divide-y divide-zinc-100">
                        {transactions.data.map((tx) => (
                            <li
                                key={tx.id}
                                className="px-4 py-3.5 transition hover:bg-zinc-50/60 sm:px-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor: tx.categoryColor ?? '#a1a1aa',
                                            }}
                                        />
                                        <span className="truncate text-sm font-medium text-zinc-900">
                                            {tx.note || tx.categoryName || 'Uncategorized'}
                                        </span>
                                    </div>

                                    <span
                                        className={`shrink-0 text-sm font-semibold tabular-nums ${
                                            tx.kind === 'income'
                                                ? 'text-emerald-700'
                                                : 'text-zinc-900'
                                        }`}
                                    >
                                        {tx.kind === 'income' ? '+' : '-'}
                                        {formatMoney(tx.amount, tx.currency)}
                                    </span>
                                </div>

                                <div className="mt-1 flex items-center justify-between gap-3 pl-5 text-xs">
                                    <p className="truncate text-zinc-400 tabular-nums">
                                        {tx.transactedOn} &bull; {tx.walletName}
                                        {tx.note && tx.categoryName ? ` • ${tx.categoryName}` : ''}
                                    </p>

                                    <div className="flex shrink-0 items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(tx)}
                                            className="cursor-pointer py-0.5 font-medium text-zinc-500 transition hover:text-zinc-900"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(tx)}
                                            className="cursor-pointer py-0.5 font-medium text-rose-500 transition hover:text-rose-700"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {transactions.last_page > 1 && (
                        <nav className="flex flex-wrap items-center justify-center gap-1 border-t border-zinc-100 px-3 py-3 sm:px-4">
                            {transactions.links.map((link, index) =>
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:py-1 ${
                                            link.active
                                                ? 'bg-zinc-900 text-white'
                                                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={index}
                                        className="px-2 py-1 text-xs text-zinc-300"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ),
                            )}
                        </nav>
                    )}
                </div>
            )}

            <Modal
                open={creating}
                title="Add transaction"
                onClose={() => setCreating(false)}
            >
                <Form
                    action="/transactions"
                    method="post"
                    resetOnSuccess={['amount', 'note']}
                    onSuccess={() => setCreating(false)}
                    className="flex flex-col gap-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <input type="hidden" name="kind" value={formKind} />
                                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1">
                                    <button
                                        type="button"
                                        onClick={() => setFormKind('expense')}
                                        className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition sm:py-1.5 ${
                                            formKind === 'expense'
                                                ? 'bg-white text-zinc-900 shadow-2xs'
                                                : 'text-zinc-500 hover:text-zinc-900'
                                        }`}
                                    >
                                        Expense
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormKind('income')}
                                        className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition sm:py-1.5 ${
                                            formKind === 'income'
                                                ? 'bg-white text-emerald-700 shadow-2xs'
                                                : 'text-zinc-500 hover:text-zinc-900'
                                        }`}
                                    >
                                        Income
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Wallet
                                    </label>
                                    <select
                                        name="wallet_id"
                                        defaultValue={wallets[0]?.id}
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    >
                                        {wallets.map((w) => (
                                            <option key={w.id} value={w.id}>
                                                {w.name} ({w.currency})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Category
                                    </label>
                                    <select
                                        name="category_id"
                                        key={formKind}
                                        defaultValue=""
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    >
                                        <option value="">Uncategorized</option>
                                        {matchingCreateCategories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Amount
                                    </label>
                                    <input
                                        name="amount"
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        required
                                        autoFocus
                                        placeholder="0.00"
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Date
                                    </label>
                                    <input
                                        name="transacted_on"
                                        type="date"
                                        defaultValue={today}
                                        required
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-700">
                                    Note <span className="font-normal text-zinc-400">(optional)</span>
                                </label>
                                <input
                                    name="note"
                                    type="text"
                                    placeholder="What was this for?"
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                />
                            </div>

                            {(errors.amount ||
                                errors.wallet_id ||
                                errors.category_id ||
                                errors.transacted_on ||
                                errors.note) && (
                                <p className="text-xs text-rose-600">
                                    {errors.amount ||
                                        errors.wallet_id ||
                                        errors.category_id ||
                                        errors.transacted_on ||
                                        errors.note}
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
                                    {processing ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>

            <Modal
                open={editingTx !== null}
                title="Edit transaction"
                onClose={() => setEditingTx(null)}
            >
                {editingTx && (
                    <Form
                        action={`/transactions/${editingTx.id}`}
                        method="put"
                        onSuccess={() => setEditingTx(null)}
                        className="flex flex-col gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <input type="hidden" name="kind" value={editKind} />
                                    <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1">
                                        <button
                                            type="button"
                                            onClick={() => setEditKind('expense')}
                                            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition sm:py-1.5 ${
                                                editKind === 'expense'
                                                    ? 'bg-white text-zinc-900 shadow-2xs'
                                                    : 'text-zinc-500 hover:text-zinc-900'
                                            }`}
                                        >
                                            Expense
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditKind('income')}
                                            className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition sm:py-1.5 ${
                                                editKind === 'income'
                                                    ? 'bg-white text-emerald-700 shadow-2xs'
                                                    : 'text-zinc-500 hover:text-zinc-900'
                                            }`}
                                        >
                                            Income
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Wallet
                                        </label>
                                        <select
                                            name="wallet_id"
                                            defaultValue={editingTx.walletId}
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        >
                                            {wallets.map((w) => (
                                                <option key={w.id} value={w.id}>
                                                    {w.name} ({w.currency})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Category
                                        </label>
                                        <select
                                            name="category_id"
                                            key={editKind}
                                            defaultValue={
                                                editingTx.kind === editKind && editingTx.categoryId
                                                    ? String(editingTx.categoryId)
                                                    : ''
                                            }
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        >
                                            <option value="">Uncategorized</option>
                                            {matchingEditCategories.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Amount
                                        </label>
                                        <input
                                            name="amount"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            defaultValue={editingTx.amount}
                                            required
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Date
                                        </label>
                                        <input
                                            name="transacted_on"
                                            type="date"
                                            defaultValue={editingTx.transactedOn}
                                            required
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Note
                                    </label>
                                    <input
                                        name="note"
                                        type="text"
                                        defaultValue={editingTx.note ?? ''}
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>

                                {(errors.amount || errors.category_id || errors.wallet_id) && (
                                    <p className="text-xs text-rose-600">
                                        {errors.amount || errors.category_id || errors.wallet_id}
                                    </p>
                                )}

                                <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setEditingTx(null)}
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
