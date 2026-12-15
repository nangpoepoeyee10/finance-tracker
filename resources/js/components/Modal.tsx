import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
}

export default function Modal({ open, title, description, onClose, children }: ModalProps) {
    useEffect(() => {
        if (!open) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onClose();
            }
        }

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-zinc-200/90 bg-white p-5 pb-7 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
            >
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 sm:hidden" />

                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-base font-semibold tracking-tight text-zinc-900">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="cursor-pointer rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                    >
                        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                            <path
                                d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}
