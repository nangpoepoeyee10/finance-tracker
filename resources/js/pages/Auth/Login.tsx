import { Form, Link, usePage } from '@inertiajs/react';

import AuthLayout from '../../layouts/AuthLayout';
import type { SharedProps } from '../../types';

export default function Login() {
    const { props } = usePage<SharedProps>();

    return (
        <AuthLayout
            title="Sign in"
            heading="Sign in to Finance Tracker"
            subtitle="Enter your email and password to continue."
        >
            {props.status && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                    {props.status}
                </div>
            )}

            <Form action="/login" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-medium text-zinc-700"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                autoFocus
                                placeholder="you@example.com"
                                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-base text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-xs font-medium text-zinc-700"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                placeholder="••••••••"
                                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-base text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-zinc-600">
                            <input
                                type="checkbox"
                                name="remember"
                                value="true"
                                className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 sm:h-3.5 sm:w-3.5"
                            />
                            <span>Keep me signed in</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-1 cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Signing in...' : 'Sign in'}
                        </button>

                        <p className="pt-1 text-center text-xs text-zinc-500">
                            New here?{' '}
                            <Link
                                href="/register"
                                className="font-medium text-zinc-900 underline underline-offset-4"
                            >
                                Create an account
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
