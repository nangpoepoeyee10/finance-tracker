# Personal Finance & Budget Tracker

A full-stack multi-currency personal finance and monthly budget management web application built with **Rust** ([Laravel for Rust](https://laravel.com/rust/docs)) and **Inertia + React + TypeScript + Tailwind CSS**.

## Purpose

This project provides a clean, reliable system for tracking personal finances across multiple wallets and currencies while learning idiomatic full-stack Rust development step by step:

- **User Authentication & Isolation** — Session-based registration, login, and logout, with per-record authorization policies (`#[policy]`) ensuring each user can only access and modify their own financial data.
- **Multi-Currency Wallets** — Manage cash, mobile wallets, and bank accounts across currencies (`MMK`, `USD`, `THB`, `SGD`, `EUR`) with accurate running balances.
- **Income & Expense Categories** — Organize entries by customizable categories and color badges without losing historical wallet balances if a category is later removed.
- **Transactions & Filtering** — Record daily income and expenses with calendar dates and notes, and filter history by date range, wallet, category, or transaction type.
- **Monthly Budgets** — Set monthly spending limits (`YYYY-MM`) per category and currency, and monitor real-time budget usage percentages.
- **Financial Dashboard** — View total balances grouped by currency alongside monthly income vs. expense comparisons.

## Why Rust (`laravel-rust`)?

Financial software benefits directly from Rust's compile-time guarantees paired with Laravel for Rust's full-stack ergonomics:

- **Exact Monetary Precision (`Decimal`)** — All balances, transaction amounts, and budgets use exact `Decimal` (`DECIMAL(15, 2)`) arithmetic rather than floating-point numbers (`f64`), preventing rounding errors.
- **Compile-Time Type Safety** — Database columns, relationships, request validation (`#[laravel::input]`), and domain enums (`Currency`, `TransactionKind`) are checked at compile time.
- **Explicit Null & Error Handling** — Nullable columns use `Option<T>` and fallible operations return `laravel::Result<T>`, eliminating unexpected null-reference crashes.
- **Compile-Time Checked Authorization** — Policy abilities (`WalletPolicy::update`, `TransactionPolicy::delete`, etc.) are passed as typed functions rather than string names, returning `404` (`Access::deny_as_not_found()`) on cross-user access attempts.
- **Fast Async Runtime & Parallel Testing** — Built on Tokio with isolated, transactional parallel MySQL test databases (`refresh_database()`).

## Tech Stack

- **Backend:** Rust (2024 Edition), `laravel-rust` v0.3, Tokio, Serde
- **Database:** MySQL (`finance_tracker`, `utf8mb4`)
- **Frontend:** Inertia.js v3, React 19, TypeScript 5.9, Tailwind CSS v4, Vite Plus

## Database Schema

| Table | Purpose | Key Columns |
| --- | --- | --- |
| `users` | User accounts & credentials | `id`, `name`, `email`, `password` |
| `wallets` | Cash / bank / e-wallet accounts | `user_id`, `name`, `currency`, `initial_balance` |
| `categories` | Income & expense categories | `user_id`, `name`, `kind`, `color` |
| `transactions` | Daily income & expense entries | `user_id`, `wallet_id`, `category_id`, `kind`, `amount`, `note`, `transacted_on` |
| `budgets` | Monthly category spending limits | `user_id`, `category_id`, `currency`, `month` (`YYYY-MM`), `amount` |

## Getting Started

### Prerequisites

- **Rust** `1.99+` (`rustc` / `cargo`)
- **Node.js** `22.18+` or `24.11+`
- **MySQL** `8.0+`

### Setup & Development

1. Configure your `.env` file (or copy `.env.example` to `.env`) and point `DATABASE_URL` to your local MySQL `finance_tracker` database:
   ```ini
   APP_NAME="Personal Finance & Budget Tracker"
   DB_CONNECTION=mysql
   DATABASE_URL=mysql://root:password@127.0.0.1/finance_tracker
   ```

2. Install frontend dependencies and run database migrations:
   ```sh
   npm install
   cargo run -- migrate
   ```

3. Start the full development stack (Rust HTTP server, queue worker, and Vite dev server):
   ```sh
   npm run dev
   ```

## Common Commands

| Task | Command |
| --- | --- |
| Run Rust server, queue & Vite | `npm run dev` |
| Run pending database migrations | `cargo run -- migrate` |
| Check migration status | `cargo run -- migrate:status` |
| Run automated test suite | `cargo test` |
| Lint Rust code | `cargo clippy --all-targets` |
| Format Rust code | `cargo fmt` |
| Typecheck TypeScript frontend | `npm run types:check` |
| Lint / format frontend | `npm run check` / `npm run check:fix` |
| Build production frontend assets | `npm run build` |

> **Note on Test Databases:** Running `cargo test` uses `refresh_database()` in `src/testing.rs` against `TEST_DATABASE_URL` (`finance_tracker_test`), which automatically creates isolated numbered MySQL copies (such as `finance_tracker_test_1`, `finance_tracker_test_2`) so tests run in parallel inside rolled-back transactions without touching data in your main `finance_tracker` database.

## Deployment (Railway / Docker)

This repository includes a hardened multi-stage `Dockerfile` (non-root runtime user, automatic `migrate --force` on boot, and Railway `PORT` / `MYSQL_URL` / `RAILWAY_PUBLIC_DOMAIN` auto-detection):

1. Create a new project on [Railway](https://railway.com) and add a **MySQL** database service.
2. Deploy this repository (via **GitHub — Only select repositories** or `railway up` CLI).
3. Configure environment variables on the app service:
   ```ini
   APP_NAME="Personal Finance & Budget Tracker"
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=base64:...          # Generate with: cargo run -- key:generate --show
   DATABASE_URL=${{MySQL.MYSQL_URL}}
   SESSION_DRIVER=database
   SESSION_ENCRYPT=true
   CACHE_STORE=database
   QUEUE_CONNECTION=database
   ```
4. Generate a public domain under **Settings -> Networking -> Generate Domain**.

## License

Open-sourced software licensed under the [MIT license](LICENSE.md).
