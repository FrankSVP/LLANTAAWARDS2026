import { useEffect, useState } from 'react';

export interface CountdownValue {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    total: number;
    expired: boolean;
}

function calculate(deadline: number): CountdownValue {
    const total = Math.max(0, deadline - Date.now());
    const totalSeconds = Math.floor(total / 1000);

    return {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
        total,
        expired: total <= 0,
    };
}

export function useCountdown(closesAt: string | null | undefined): CountdownValue {
    const deadline = closesAt ? new Date(closesAt).getTime() : Number.NaN;
    const [value, setValue] = useState<CountdownValue>(() => calculate(Number.isNaN(deadline) ? 0 : deadline));

    useEffect(() => {
        if (Number.isNaN(deadline)) {
            setValue(calculate(0));
            return;
        }

        setValue(calculate(deadline));
        const intervalId = window.setInterval(() => setValue(calculate(deadline)), 1000);

        return () => window.clearInterval(intervalId);
    }, [deadline]);

    return value;
}
