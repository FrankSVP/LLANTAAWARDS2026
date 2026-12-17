import type { ReactNode } from 'react';

interface StatusBannerProps {
    icon: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
    animate?: boolean;
}

export default function StatusBanner({ icon, title, description, action, animate = false }: StatusBannerProps) {
    return (
        <div
            className={`mx-auto mb-2 flex max-w-6xl flex-col gap-3 rounded-2xl border border-gold/20 bg-gold/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between ${
                animate ? 'animate-pop' : ''
            }`}
        >
            <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0 text-gold" aria-hidden="true">
                    {icon}
                </span>
                <div>
                    <h2 className="text-base font-semibold text-white">{title}</h2>
                    <p className="mt-0.5 text-sm text-white/60">{description}</p>
                </div>
            </div>
            {action}
        </div>
    );
}
