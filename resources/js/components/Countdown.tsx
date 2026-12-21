import { useEffect } from 'react';
import { useCountdown } from '../hooks/useCountdown';

function pad(value: number): string {
    return value.toString().padStart(2, '0');
}

interface CountdownProps {
    closesAt: string | null | undefined;
    onExpire?: () => void;
    compact?: boolean;
}

export default function Countdown({ closesAt, onExpire, compact = false }: CountdownProps) {
    const countdown = useCountdown(closesAt);

    useEffect(() => {
        if (countdown.expired) {
            onExpire?.();
        }
    }, [countdown.expired, onExpire]);

    if (countdown.expired) {
        return (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white/70">
                La votación ha cerrado
            </div>
        );
    }

    const units = [
        { label: 'días', value: pad(countdown.days) },
        { label: 'horas', value: pad(countdown.hours) },
        { label: 'min', value: pad(countdown.minutes) },
        { label: 'seg', value: pad(countdown.seconds) },
    ];

    return (
        <div className={`grid grid-cols-4 ${compact ? 'gap-1.5' : 'gap-2 sm:gap-3'}`}>
            {units.map((unit) => (
                <div
                    key={unit.label}
                    className={`rounded-xl border border-white/10 bg-white/[0.03] text-center ${
                        compact ? 'px-2 py-1' : 'px-2 py-3 sm:px-4'
                    }`}
                >
                    <span
                        className={`block font-semibold text-white tabular-nums ${
                            compact ? 'text-sm sm:text-base' : 'text-2xl sm:text-3xl'
                        }`}
                    >
                        {unit.value}
                    </span>
                    <span className="mt-0.5 block text-[9px] font-medium tracking-[0.16em] text-white/40 uppercase sm:text-xs">
                        {unit.label}
                    </span>
                </div>
            ))}
        </div>
    );
}
