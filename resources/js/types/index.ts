export type Currency = 'MMK' | 'USD' | 'THB' | 'SGD' | 'EUR';

export type TransactionKind = 'income' | 'expense';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
}

export interface WalletItem {
    id: number;
    name: string;
    currency: Currency;
    initialBalance: string;
    currentBalance: string;
    transactionsCount: number;
}

export interface CategoryItem {
    id: number;
    name: string;
    kind: TransactionKind;
    color: string;
    transactionsCount: number;
    budgetsCount: number;
}

export interface WalletOption {
    id: number;
    name: string;
    currency: Currency;
}

export interface CategoryOption {
    id: number;
    name: string;
    kind: TransactionKind;
    color: string;
}

export interface TransactionItem {
    id: number;
    walletId: number;
    walletName: string;
    currency: Currency;
    categoryId: number | null;
    categoryName: string | null;
    categoryColor: string | null;
    kind: TransactionKind;
    amount: string;
    note: string | null;
    transactedOn: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number | null;
    active: boolean;
}

export interface Paginated<T> {
    current_page: number;
    data: T[];
    from: number | null;
    last_page: number;
    links: PaginationLink[];
    next_page_url: string | null;
    prev_page_url: string | null;
    per_page: number;
    to: number | null;
    total: number;
}

export interface BudgetItem {
    id: number;
    categoryId: number;
    categoryName: string;
    categoryColor: string;
    currency: Currency;
    month: string;
    amount: string;
    spent: string;
    remaining: string;
    percentage: number;
    isOverBudget: boolean;
}

export interface SharedProps {
    name: string;
    auth: {
        user: AuthUser | null;
    };
    status: string | null;
    [key: string]: unknown;
}
