import CandidateRoulette from './CandidateRoulette';
import Countdown from './Countdown';
import type { Category } from '../types';

interface CategorySlideProps {
    category: Category;
    index: number;
    total: number;
    selectedNominationId: number | undefined;
    locked: boolean;
    isOpen: boolean;
    closesAt: string;
    onSelect: (categoryId: number, nominationId: number | null) => void;
    onExpire: () => void;
}

export default function CategorySlide({
    category,
    index,
    total,
    selectedNominationId,
    locked,
    isOpen,
    closesAt,
    onSelect,
    onExpire,
}: CategorySlideProps) {
    return (
        <section className="relative flex min-h-[calc(100svh-4.0625rem)] flex-col">
            <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-3 pb-40 sm:px-6 sm:pt-5 sm:pb-32">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-2">
                        <span className="rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-gold uppercase tabular-nums sm:text-[11px]">
                            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                        </span>
                        <span
                            className={`chip text-[10px] sm:text-[11px] ${
                                isOpen ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    isOpen ? 'animate-pulse-soft bg-emerald-300' : 'bg-rose-300'
                                }`}
                            />
                            {isOpen ? 'Abierta' : 'Cerrada'}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="label-caps hidden sm:inline">Cierra en</span>
                        <Countdown closesAt={closesAt} onExpire={onExpire} compact />
                    </div>
                </div>

                <div className="flex flex-1 flex-col justify-center pt-4 sm:pt-5">
                    <header className="relative z-10 mx-auto max-w-4xl text-center">
                        <span className="mx-auto block h-px w-16 bg-gold/50" aria-hidden="true" />
                        <h1 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
                            {category.name}
                        </h1>
                    </header>

                    <fieldset disabled={locked} className="min-w-0">
                        <legend className="sr-only">{category.name}</legend>
                        <CandidateRoulette
                            categoryId={category.id}
                            nominations={category.nominations}
                            selectedNominationId={selectedNominationId}
                            locked={locked}
                            onSelect={onSelect}
                        />
                    </fieldset>

                    {selectedNominationId !== undefined && !locked ? (
                        <button
                            type="button"
                            onClick={() => onSelect(category.id, null)}
                            className="relative z-10 mx-auto mt-4 text-xs font-medium text-white/40 underline-offset-4 transition hover:text-gold hover:underline"
                        >
                            Quitar mi voto
                        </button>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
