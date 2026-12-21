import { useMemo, type CSSProperties } from 'react';

const COLORS = ['#F5C451', '#FFF0B5', '#FFFFFF', '#D99A22', '#F8DF8E', '#B77A17'];

interface ConfettiProps {
    show: boolean;
}

export default function Confetti({ show }: ConfettiProps) {
    const pieces = useMemo(
        () =>
            Array.from({ length: 42 }, (_, index) => ({
                id: index,
                left: (index * 37) % 100,
                delay: ((index * 53) % 800) / 1000,
                duration: 2.2 + ((index * 29) % 90) / 100,
                drift: ((index % 2 === 0 ? 1 : -1) * (40 + ((index * 17) % 160))).toString() + 'px',
                rotate: (index * 47) % 360,
                color: COLORS[index % COLORS.length],
                size: 7 + ((index * 13) % 8),
            })),
        [],
    );

    if (!show) {
        return null;
    }

    return (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
            {pieces.map((piece) => (
                <span
                    key={piece.id}
                    className="animate-confetti-fall absolute top-0 block rounded-[2px]"
                    style={
                        {
                            left: `${piece.left}%`,
                            width: `${piece.size}px`,
                            height: `${piece.size * 1.6}px`,
                            backgroundColor: piece.color,
                            animationDelay: `${piece.delay}s`,
                            animationDuration: `${piece.duration}s`,
                            transform: `rotate(${piece.rotate}deg)`,
                            '--confetti-drift': piece.drift,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}
