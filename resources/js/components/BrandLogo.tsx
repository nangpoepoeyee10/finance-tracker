import { useId } from 'react';

interface BrandLogoProps {
    size?: 'sm' | 'md' | 'lg';
    showText?: boolean;
    title?: string;
    hideTextOnMobile?: boolean;
}

const SIZE_CLASSES = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
} as const;

export default function BrandLogo({
    size = 'sm',
    showText = true,
    title = 'Finance Tracker',
    hideTextOnMobile = false,
}: BrandLogoProps) {
    const uid = useId();
    const bgId = `ft-bg-${uid}`;
    const flapId = `ft-flap-${uid}`;

    return (
        <span className="inline-flex items-center gap-2.5">
            <svg
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                className={`${SIZE_CLASSES[size]} shrink-0 drop-shadow-2xs`}
            >
                <defs>
                    <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="55%" stopColor="#059669" />
                        <stop offset="100%" stopColor="#0f766e" />
                    </linearGradient>
                    <linearGradient id={flapId} x1="16" y1="14" x2="44" y2="24" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#d1fae5" />
                        <stop offset="100%" stopColor="#6ee7b7" />
                    </linearGradient>
                </defs>

                <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${bgId})`} />
                <rect
                    x="2.75"
                    y="2.75"
                    width="58.5"
                    height="58.5"
                    rx="14.25"
                    stroke="#ffffff"
                    strokeOpacity="0.22"
                    strokeWidth="1.5"
                />

                <path
                    d="M17 22V18.6C17 16.5 18.5 14.7 20.6 14.3L39.8 11.1C42.3 10.7 44.5 12.6 44.5 15.1V22H17Z"
                    fill={`url(#${flapId})`}
                />

                <rect x="13" y="20" width="35" height="29" rx="7" fill="#ffffff" />

                <rect x="19" y="37" width="4.2" height="6.5" rx="1.6" fill="#10b981" />
                <rect x="25.4" y="33" width="4.2" height="10.5" rx="1.6" fill="#059669" />
                <rect x="31.8" y="28.5" width="4.2" height="15" rx="1.6" fill="#047857" />

                <path
                    d="M19.5 31.5L26 26.8L30.2 29.2L36.2 23.8"
                    stroke="#059669"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M32.6 23.6H36.4V27.4"
                    stroke="#059669"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <rect x="40" y="30" width="12" height="9" rx="4.5" fill="#064e3b" />
                <circle cx="44.3" cy="34.5" r="2.1" fill="#6ee7b7" />
            </svg>

            {showText && (
                <span
                    className={`text-sm font-semibold tracking-tight text-slate-900 ${
                        hideTextOnMobile ? 'hidden sm:inline' : ''
                    }`}
                >
                    {title}
                </span>
            )}
        </span>
    );
}
