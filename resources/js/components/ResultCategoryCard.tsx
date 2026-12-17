import { TrophyIcon } from './icons';
import type { ResultCategory } from '../types';

interface ResultCategoryCardProps {
    category: ResultCategory;
    index: number;
}

export default function ResultCategoryCard({ category, index }: ResultCategoryCardProps) {
    const winnerNames = category.nominations
        .filter((nomination) => category.winners.includes(nomination.id))
        .map((nomination) => nomination.name);
    const hasTie = winnerNames.length > 1;

    return (
        <article
            className="animate-fade-up surface flex h-full flex-col p-5 sm:p-6"
            style={{ animationDelay: `${Math.min(index * 35, 280)}ms` }}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-display text-xs italic text-gold/70 tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-base leading-snug font-semibold tracking-tight text-white sm:text-lg">
                        {category.name}
                    </h3>
                </div>
                <span className="chip shrink-0 tabular-nums">
                    {category.total_votes} {category.total_votes === 1 ? 'voto' : 'votos'}
                </span>
            </div>

            {winnerNames.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-gold/25 bg-gold/[0.07] px-3.5 py-2.5 text-sm text-gold">
                    <TrophyIcon className="h-4 w-4 shrink-0" />
                    <span className="font-medium">{hasTie ? 'Empate entre:' : 'Ganador:'}</span>
                    <span className="font-semibold text-white">{winnerNames.join(' · ')}</span>
                </div>
            ) : null}

            <ol className="mt-5 flex-1 space-y-4">
                {category.nominations.map((nomination, rank) => {
                    const isWinner = category.winners.includes(nomination.id);
                    const barWidth = Math.max(nomination.percentage, nomination.votes > 0 ? 3 : 0);

                    return (
                        <li key={nomination.id}>
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span
                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold tabular-nums ${
                                            isWinner
                                                ? 'bg-gold/10 text-gold ring-1 ring-gold/30'
                                                : 'bg-white/5 text-white/40'
                                        }`}
                                    >
                                        {rank + 1}
                                    </span>
                                    <span
                                        className={`min-w-0 font-medium break-words ${
                                            isWinner ? 'text-white' : 'text-white/70'
                                        }`}
                                    >
                                        {nomination.name}
                                    </span>
                                </div>
                                <div className="shrink-0 text-right">
                                    <span className="font-semibold text-white tabular-nums">
                                        {nomination.votes}
                                    </span>
                                    <span className="ml-1.5 text-xs text-white/40 tabular-nums">
                                        {nomination.percentage.toFixed(1)}%
                                    </span>
                                </div>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                                <div
                                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                                        isWinner ? 'bg-gold' : 'bg-white/15'
                                    }`}
                                    style={{ width: `${Math.min(barWidth, 100)}%` }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ol>

            {category.total_votes === 0 ? (
                <p className="mt-4 text-xs text-white/40">Aún no hay votos en esta categoría.</p>
            ) : null}
        </article>
    );
}
