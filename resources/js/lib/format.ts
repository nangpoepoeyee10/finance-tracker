import type { Currency } from '../types';

export function formatMoney(amount: string, currency: Currency): string {
    const trimmed = amount.trim();
    const isNegative = trimmed.startsWith('-');
    const unsigned = isNegative ? trimmed.slice(1) : trimmed;
    const [wholePart = '0', rawDecimals = ''] = unsigned.split('.');

    const formattedWhole = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const decimals = rawDecimals.padEnd(2, '0').slice(0, 2);
    const sign = isNegative ? '-' : '';

    return `${sign}${formattedWhole}.${decimals} ${currency}`;
}
