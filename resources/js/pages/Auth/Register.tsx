import { Form, Link } from '@inertiajs/react';

import AuthLayout from '../../layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout
            title="Create account"
            heading="Create your account"
            subtitle="Track wallets, expenses, and monthly budgets in one place."
        >
            <Form action="/register" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-xs font-medium text-zinc-700"
                            >
                                Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                required
                                autoFocus
                                placeholder="Aung Kyaw"
                                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-base text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                            )}
                        </div>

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
                                autoComplete="new-password"
                                required
                                placeholder="Min. 8 characters"
                                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-base text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="block text-xs font-medium text-zinc-700"
                            >
                                Confirm password
                            </label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                required
                                placeholder="Repeat password"
                                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-base text-zinc-900 transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-1 cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Creating account...' : 'Create account'}
                        </button>

                        <p className="pt-1 text-center text-xs text-zinc-500">
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                className="font-medium text-zinc-900 underline underline-offset-4"
                            >
                                Sign in
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
