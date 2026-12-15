import { Form, router } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import { formatMoney } from '../../lib/format';
import type { Currency, WalletItem } from '../../types';

interface WalletsIndexProps {
    wallets: WalletItem[];
    currencies: Currency[];
}

export default function WalletsIndex({ wallets, currencies }: WalletsIndexProps) {
    const [editingId, setEditingId] = useState<number | null>(null);

    function handleDelete(wallet: WalletItem) {
        const warning =
            wallet.transactionsCount > 0
                ? `Delete "${wallet.name}" and its ${wallet.transactionsCount} recorded transaction(s)?`
                : `Delete "${wallet.name}"?`;

        if (window.confirm(warning)) {
            router.delete(`/wallets/${wallet.id}`);
        }
    }

    return (
        <AppLayout title="Wallets">
            <div className="mb-8">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Wallets</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Manage your cash, mobile money, and bank accounts across currencies.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <section className="lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                        <h2 className="text-base font-semibold text-slate-900">Add new wallet</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Choose a currency and starting balance for this account.
                        </p>

                        <Form action="/wallets" method="post" resetOnSuccess className="mt-5 flex flex-col gap-4">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="wallet-name"
                                            className="block text-sm font-medium text-slate-700"
                                        >
                                            Wallet name
                                        </label>
                                        <input
                                            id="wallet-name"
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="e.g. Cash Wallet, KBZPay, USD Savings"
                                            className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="wallet-currency"
                                            className="block text-sm font-medium text-slate-700"
                                        >
                                            Currency
                                        </label>
                                        <select
                                            id="wallet-currency"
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
                                        {errors.currency && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.currency}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="wallet-balance"
                                            className="block text-sm font-medium text-slate-700"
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
                                            className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        />
                                        {errors.initial_balance && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.initial_balance}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-1 cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Saving...' : 'Create wallet'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </section>

                <section className="lg:col-span-2">
                    {wallets.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                            <p className="text-sm font-medium text-slate-900">No wallets yet</p>
                            <p className="mt-1 text-xs text-slate-500">
                                Create your first wallet on the left to start tracking balances.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {wallets.map((wallet) => {
                                const isEditing = editingId === wallet.id;

                                return (
                                    <div
                                        key={wallet.id}
                                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                                    >
                                        {isEditing ? (
                                            <Form
                                                action={`/wallets/${wallet.id}`}
                                                method="put"
                                                onSuccess={() => setEditingId(null)}
                                                className="flex flex-col gap-3"
                                            >
                                                {({ errors, processing }) => (
                                                    <>
                                                        <div>
                                                            <label className="block text-xs font-medium text-slate-600">
                                                                Wallet name
                                                            </label>
                                                            <input
                                                                name="name"
                                                                type="text"
                                                                defaultValue={wallet.name}
                                                                required
                                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                            />
                                                            {errors.name && (
                                                                <p className="mt-1 text-xs text-rose-600">
                                                                    {errors.name}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div>
                                                                <label className="block text-xs font-medium text-slate-600">
                                                                    Currency
                                                                </label>
                                                                <select
                                                                    name="currency"
                                                                    defaultValue={wallet.currency}
                                                                    className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                                                                >
                                                                    {currencies.map((code) => (
                                                                        <option key={code} value={code}>
                                                                            {code}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            <div>
                                                                <label className="block text-xs font-medium text-slate-600">
                                                                    Initial balance
                                                                </label>
                                                                <input
                                                                    name="initial_balance"
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    defaultValue={wallet.initialBalance}
                                                                    required
                                                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                                                />
                                                            </div>
                                                        </div>
                                                        {errors.initial_balance && (
                                                            <p className="text-xs text-rose-600">
                                                                {errors.initial_balance}
                                                            </p>
                                                        )}

                                                        <div className="mt-2 flex items-center justify-end gap-2">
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
                                                    </>
                                                )}
                                            </Form>
                                        ) : (
                                            <>
                                                <div>
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h3 className="text-base font-semibold text-slate-900">
                                                            {wallet.name}
                                                        </h3>
                                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                                                            {wallet.currency}
                                                        </span>
                                                    </div>

                                                    <p className="mt-4 text-xs font-medium tracking-wide text-slate-500 uppercase">
                                                        Current balance
                                                    </p>
                                                    <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                                                        {formatMoney(wallet.currentBalance, wallet.currency)}
                                                    </p>
                                                </div>

                                                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                                                    <span>
                                                        Initial: {formatMoney(wallet.initialBalance, wallet.currency)}{' '}
                                                        &bull; {wallet.transactionsCount} tx
                                                    </span>

                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(wallet.id)}
                                                            className="cursor-pointer font-medium text-slate-700 hover:text-emerald-700"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(wallet)}
                                                            className="cursor-pointer font-medium text-rose-600 hover:text-rose-700"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
