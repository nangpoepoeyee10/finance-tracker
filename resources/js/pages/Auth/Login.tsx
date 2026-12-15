import { Form, Link, usePage } from '@inertiajs/react';

import AuthLayout from '../../layouts/AuthLayout';
import type { SharedProps } from '../../types';

export default function Login() {
    const { props } = usePage<SharedProps>();

    return (
        <AuthLayout
            title="Log in"
            heading="Welcome back"
            subtitle="Sign in to manage your wallets, expenses, and monthly budgets."
        >
            {props.status && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {props.status}
                </div>
            )}

            <Form action="/login" method="post" className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                autoFocus
                                placeholder="you@example.com"
                                className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                            />
                            {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                placeholder="••••••••"
                                className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                            />
                            {errors.password && (
                                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.password}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-sm text-slate-600">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    value="true"
                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                                />
                                <span>Remember me</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-600/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Signing in...' : 'Sign in'}
                        </button>

                        <p className="text-center text-sm text-slate-600">
                            Don&apos;t have an account?{' '}
                            <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
                                Create one
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
