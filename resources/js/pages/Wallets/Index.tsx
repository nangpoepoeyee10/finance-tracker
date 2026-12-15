import { Form, router } from '@inertiajs/react';
import { useState } from 'react';

import Modal from '../../components/Modal';
import AppLayout from '../../layouts/AppLayout';
import { formatMoney } from '../../lib/format';
import type { Currency, WalletItem } from '../../types';

interface WalletsIndexProps {
    wallets: WalletItem[];
    currencies: Currency[];
}

export default function WalletsIndex({ wallets, currencies }: WalletsIndexProps) {
    const [creating, setCreating] = useState(false);
    const [editingWallet, setEditingWallet] = useState<WalletItem | null>(null);

    function handleDelete(wallet: WalletItem) {
        const warning =
            wallet.transactionsCount > 0
                ? `Delete "${wallet.name}" and its ${wallet.transactionsCount} transaction(s)?`
                : `Delete "${wallet.name}"?`;

        if (window.confirm(warning)) {
            router.delete(`/wallets/${wallet.id}`);
        }
    }

    return (
        <AppLayout title="Wallets">
            <div className="mb-6 flex items-center justify-between gap-3 sm:mb-7">
                <div className="min-w-0">
                    <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Wallets</h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                        Cash, mobile money, and bank accounts
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="shrink-0 cursor-pointer rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                >
                    + Add wallet
                </button>
            </div>

            {wallets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center sm:p-12">
                    <p className="text-sm font-medium text-zinc-900">No wallets yet</p>
                    <p className="mt-1 text-xs text-zinc-500">
                        Add a wallet in MMK, USD, THB, SGD, or EUR to begin tracking balances.
                    </p>
                    <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="mt-4 cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-zinc-800 sm:py-2"
                    >
                        Create first wallet
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {wallets.map((wallet) => (
                        <div
                            key={wallet.id}
                            className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 transition hover:border-zinc-300 sm:p-5"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="truncate text-sm font-semibold text-zinc-900">
                                        {wallet.name}
                                    </h2>
                                    <span className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                                        {wallet.currency}
                                    </span>
                                </div>

                                <p className="mt-3.5 text-xl font-semibold tracking-tight break-words text-zinc-900 tabular-nums sm:mt-4 sm:text-2xl">
                                    {formatMoney(wallet.currentBalance, wallet.currency)}
                                </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-400 sm:mt-5">
                                <span className="truncate tabular-nums">
                                    Initial {wallet.initialBalance} &bull;{' '}
                                    {wallet.transactionsCount} tx
                                </span>

                                <div className="flex shrink-0 items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setEditingWallet(wallet)}
                                        className="cursor-pointer py-0.5 font-medium text-zinc-600 transition hover:text-zinc-900"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(wallet)}
                                        className="cursor-pointer py-0.5 font-medium text-rose-500 transition hover:text-rose-700"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                open={creating}
                title="Add wallet"
                description="Set a name, currency, and starting balance."
                onClose={() => setCreating(false)}
            >
                <Form
                    action="/wallets"
                    method="post"
                    resetOnSuccess
                    onSuccess={() => setCreating(false)}
                    className="flex flex-col gap-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label
                                    htmlFor="wallet-name"
                                    className="block text-xs font-medium text-zinc-700"
                                >
                                    Wallet name
                                </label>
                                <input
                                    id="wallet-name"
                                    name="name"
                                    type="text"
                                    required
                                    autoFocus
                                    placeholder="e.g. Cash, KBZPay, USD Account"
                                    className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="wallet-currency"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Currency
                                    </label>
                                    <select
                                        id="wallet-currency"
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
                                    <label
                                        htmlFor="wallet-balance"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Initial balance
                                    </label>
                                    <input
                                        id="wallet-balance"
                                        name="initial_balance"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        defaultValue="0"
                                        required
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                </div>
                            </div>
                            {(errors.currency || errors.initial_balance) && (
                                <p className="text-xs text-rose-600">
                                    {errors.currency || errors.initial_balance}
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
                                    {processing ? 'Saving...' : 'Create wallet'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>

            <Modal
                open={editingWallet !== null}
                title="Edit wallet"
                onClose={() => setEditingWallet(null)}
            >
                {editingWallet && (
                    <Form
                        action={`/wallets/${editingWallet.id}`}
                        method="put"
                        onSuccess={() => setEditingWallet(null)}
                        className="flex flex-col gap-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-700">
                                        Wallet name
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        defaultValue={editingWallet.name}
                                        required
                                        autoFocus
                                        className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-700">
                                            Currency
                                        </label>
                                        <select
                                            name="currency"
                                            defaultValue={editingWallet.currency}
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
                                            Initial balance
                                        </label>
                                        <input
                                            name="initial_balance"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            defaultValue={editingWallet.initialBalance}
                                            required
                                            className="mt-1.5 block w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-base text-zinc-900 tabular-nums focus:border-zinc-900 focus:outline-none sm:py-2 sm:text-sm"
                                        />
                                    </div>
                                </div>
                                {errors.initial_balance && (
                                    <p className="text-xs text-rose-600">
                                        {errors.initial_balance}
                                    </p>
                                )}

                                <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setEditingWallet(null)}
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
