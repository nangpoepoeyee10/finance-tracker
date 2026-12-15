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

export interface SharedProps {
    name: string;
    auth: {
        user: AuthUser | null;
    };
    status: string | null;
    [key: string]: unknown;
}
