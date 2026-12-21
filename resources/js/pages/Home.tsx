import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import CategorySlide from '../components/CategorySlide';
import Confetti from '../components/Confetti';
import NavBar from '../components/NavBar';
import StatusBanner from '../components/StatusBanner';
import { AlertIcon, CheckIcon, InboxIcon, LockIcon } from '../components/icons';
import { ApiError, getBallotStatus, getConfig, getResults, submitBallot } from '../lib/api';
import type { Category, ConfigResponse } from '../types';

const DRAFT_KEY = 'llanta-awards-2026-ballot';

function readDraft(): Record<string, unknown> {
    try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : {};

        return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : {};
    } catch {
        return {};
    }
}

function sanitizeDraft(draft: Record<string, unknown>, categories: Category[]): Record<number, number> {
    const selections: Record<number, number> = {};

    for (const category of categories) {
        const rawNominationId = draft[String(category.id)];
        const nominationId = Number(rawNominationId);

        if (category.nominations.some((nomination) => nomination.id === nominationId)) {
            selections[category.id] = nominationId;
        }
    }

    return selections;
}

export default function Home() {
    const [config, setConfig] = useState<ConfigResponse | null>(null);
    const [hasVoted, setHasVoted] = useState(false);
    const [expired, setExpired] = useState(false);
    const [selections, setSelections] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [justVoted, setJustVoted] = useState(false);
    const [totalBallots, setTotalBallots] = useState<number | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [currentIndex, setCurrentIndex] = useState(0);
    const touchStartX = useRef<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load(): Promise<void> {
            setLoading(true);
            setLoadError(null);

            try {
                const [loadedConfig, status] = await Promise.all([getConfig(), getBallotStatus()]);

                if (cancelled) {
                    return;
                }

                setConfig(loadedConfig);
                setHasVoted(status.has_voted);
                setExpired(!status.is_open);
                setSelections(status.has_voted ? {} : sanitizeDraft(readDraft(), loadedConfig.categories));

                if (status.has_voted) {
                    try {
                        window.localStorage.removeItem(DRAFT_KEY);
                    } catch {
                        // Storage can be unavailable in private browsing; voting still works server-side.
                    }
                }
            } catch (error) {
                if (!cancelled) {
                    setLoadError(
                        error instanceof ApiError
                            ? error.message
                            : 'No pudimos cargar la votación. Inténtalo de nuevo en unos segundos.',
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    useEffect(() => {
        if (loading || hasVoted) {
            return;
        }

        try {
            window.localStorage.setItem(DRAFT_KEY, JSON.stringify(selections));
        } catch {
            // Ignore storage failures; the ballot is still kept in memory.
        }
    }, [selections, loading, hasVoted]);

    useEffect(() => {
        let cancelled = false;

        async function refreshStats(): Promise<void> {
            try {
                const results = await getResults();

                if (cancelled) {
                    return;
                }

                setTotalBallots(results.meta.total_ballots);

                if (!results.meta.is_open) {
                    setExpired(true);
                }
            } catch {
                // Stats are non-critical; keep the last known value.
            }
        }

        void refreshStats();
        const intervalId = window.setInterval(() => void refreshStats(), 10000);

        return () => {
            cancelled = true;
            window.clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        if (!justVoted) {
            return;
        }

        const timeoutId = window.setTimeout(() => setJustVoted(false), 3600);

        return () => window.clearTimeout(timeoutId);
    }, [justVoted]);

    const handleExpire = useCallback(() => setExpired(true), []);

    const categories = useMemo(() => config?.categories ?? [], [config]);
    const selectedCount = Object.keys(selections).length;
    const progress = categories.length > 0 ? Math.round((selectedCount / categories.length) * 100) : 0;
    const isOpen = Boolean(config?.voting.is_open) && !expired;
    const locked = hasVoted || !isOpen;
    const currentCategory = categories[currentIndex] ?? null;

    const goToCategory = useCallback(
        (index: number) => {
            const maxIndex = Math.max(0, categories.length - 1);
            setCurrentIndex(Math.min(Math.max(index, 0), maxIndex));
        },
        [categories.length],
    );

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentIndex]);

    useEffect(() => {
        if (!config) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target;

            if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
                return;
            }

            if (event.key === 'ArrowLeft') {
                goToCategory(currentIndex - 1);
            }

            if (event.key === 'ArrowRight') {
                goToCategory(currentIndex + 1);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [config, currentIndex, goToCategory]);

    const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        if (touchStartX.current === null) {
            return;
        }

        const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;

        if (Math.abs(delta) < 70) {
            return;
        }

        if (delta < 0) {
            goToCategory(currentIndex + 1);
        } else {
            goToCategory(currentIndex - 1);
        }
    };

    const handleSelect = (categoryId: number, nominationId: number | null) => {
        if (locked) {
            return;
        }

        setSubmitError(null);
        setSelections((previous) => {
            const next = { ...previous };

            if (nominationId === null) {
                delete next[categoryId];
            } else {
                next[categoryId] = nominationId;
            }

            return next;
        });
    };

    const handleSubmit = async () => {
        if (selectedCount === 0) {
            setSubmitError('Selecciona al menos una nominación antes de enviar tu voto.');
            return;
        }

        if (locked || submitting) {
            return;
        }

        setSubmitting(true);
        setSubmitError(null);

        try {
            await submitBallot(selections);
            setHasVoted(true);
            setJustVoted(true);
            setSelections({});

            try {
                window.localStorage.removeItem(DRAFT_KEY);
            } catch {
                // Ignore storage failures.
            }

            try {
                const results = await getResults();
                setTotalBallots(results.meta.total_ballots);
            } catch {
                // Non-critical stats refresh.
            }
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.status === 422 && error.message.includes('Ya registramos')) {
                    setHasVoted(true);
                    setSubmitError(null);

                    try {
                        window.localStorage.removeItem(DRAFT_KEY);
                    } catch {
                        // Ignore storage failures.
                    }
                } else if (error.status === 422 && error.message.includes('cerrada')) {
                    setExpired(true);
                    setSubmitError(null);
                } else {
                    setSubmitError(error.message);
                }
            } else {
                setSubmitError('No pudimos enviar tu voto. Inténtalo de nuevo en unos segundos.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col">
                <NavBar />
                <main className="flex flex-1 items-center justify-center px-4 py-20">
                    <div className="surface w-full max-w-md p-8 text-center">
                        <span className="mx-auto block h-6 w-6 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
                        <p className="mt-5 text-base font-semibold text-white">Preparando la votación…</p>
                        <p className="mt-1 text-sm text-white/50">Cargando categorías y nominaciones.</p>
                    </div>
                </main>
            </div>
        );
    }

    if (loadError || !config) {
        return (
            <div className="flex min-h-screen flex-col">
                <NavBar />
                <main className="flex flex-1 items-center justify-center px-4 py-20">
                    <div className="w-full max-w-md rounded-2xl border border-rose-400/20 bg-rose-400/[0.04] p-8 text-center">
                        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-rose-400/20 text-rose-300">
                            <AlertIcon className="h-5 w-5" />
                        </span>
                        <p className="mt-5 text-base font-semibold text-white">No pudimos abrir la votación</p>
                        <p className="mt-2 text-sm text-white/60">{loadError ?? 'Ocurrió un error inesperado.'}</p>
                        <button
                            type="button"
                            onClick={() => setReloadKey((key) => key + 1)}
                            className="btn btn-primary mt-6"
                        >
                            Reintentar
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    const resultsLink = (label: string) => (
        <Link href="/resultados" className="btn btn-primary shrink-0">
            {label}
        </Link>
    );

    const statusBanner = justVoted ? (
        <StatusBanner
            animate
            icon={<CheckIcon className="h-5 w-5" />}
            title="¡Voto registrado!"
            description="Tu papeleta quedó guardada. Ahora sí, a discutir los resultados."
            action={resultsLink('Ver resultados en vivo')}
        />
    ) : hasVoted ? (
        <StatusBanner
            icon={<CheckIcon className="h-5 w-5" />}
            title="Ya registramos tu voto"
            description="Desde este dispositivo ya no se puede volver a votar. Puedes seguir los resultados en vivo."
            action={resultsLink('Ver resultados en vivo')}
        />
    ) : !isOpen ? (
        <StatusBanner
            icon={<LockIcon className="h-5 w-5" />}
            title="La votación ha cerrado"
            description="Ya no se admiten nuevos votos. Mira quién se lleva el trofeo."
            action={resultsLink('Ver resultados finales')}
        />
    ) : null;

    return (
        <div className="flex min-h-screen flex-col">
            <Confetti show={justVoted} />
            <NavBar />

            <main className="flex-1">
                <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
                    {statusBanner ? <div className="px-4 pt-4 sm:px-6">{statusBanner}</div> : null}

                    {currentCategory ? (
                        <CategorySlide
                            key={currentCategory.id}
                            category={currentCategory}
                            index={currentIndex}
                            total={categories.length}
                            selectedNominationId={selections[currentCategory.id]}
                            locked={locked}
                            isOpen={isOpen}
                            closesAt={config.voting.closes_at}
                            onSelect={handleSelect}
                            onExpire={handleExpire}
                        />
                    ) : (
                        <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-center justify-center px-4 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 text-white/40">
                                <InboxIcon className="h-7 w-7" />
                            </span>
                            <h1 className="mt-5 text-2xl font-semibold text-white">
                                Todavía no hay categorías disponibles
                            </h1>
                            <p className="mt-2 text-sm text-white/50">
                                Las categorías se activarán cuando tengan al menos dos nominaciones.
                            </p>
                        </div>
                    )}
                </div>
            </main>


            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-black/95 backdrop-blur-xl">
                <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 sm:py-4">
                    {submitError ? (
                        <p
                            role="alert"
                            className="mb-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2 text-sm font-medium text-rose-200"
                        >
                            {submitError}
                        </p>
                    ) : null}

                    {hasVoted ? (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm font-medium text-white/70">
                                Tu voto ya está registrado. Gracias por participar.
                            </p>
                            {resultsLink('Ver resultados en vivo')}
                        </div>
                    ) : !isOpen ? (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm font-medium text-white/70">
                                La votación ha cerrado. Los resultados finales ya están disponibles.
                            </p>
                            {resultsLink('Ver resultados finales')}
                        </div>
                    ) : (
                        <>
                            <div className="mb-2 flex items-center justify-between gap-4 text-[11px] font-medium text-white/40 sm:text-xs">
                                <span>
                                    <span className="font-semibold text-gold">{selectedCount}</span> de{' '}
                                    {categories.length}
                                    {totalBallots !== null ? ` · ${totalBallots} papeletas` : ''}
                                </span>
                            </div>

                            <div className="mb-3 h-1 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gold transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <div className="flex items-center justify-between gap-2 sm:gap-4">
                                <button
                                    type="button"
                                    onClick={() => goToCategory(currentIndex - 1)}
                                    disabled={currentIndex === 0}
                                    aria-label="Categoría anterior"
                                    className="btn btn-ghost w-11 px-0 sm:w-auto sm:px-4"
                                >
                                    <span aria-hidden="true">←</span>
                                    <span className="hidden sm:inline">Anterior</span>
                                </button>

                                <div className="hidden flex-1 items-center justify-center gap-1.5 md:flex">
                                    {categories.map((category, categoryIndex) => {
                                        const isCurrent = categoryIndex === currentIndex;
                                        const isSelected = selections[category.id] !== undefined;

                                        return (
                                            <button
                                                key={category.id}
                                                type="button"
                                                onClick={() => goToCategory(categoryIndex)}
                                                aria-label={`Ir a la categoría ${categoryIndex + 1}: ${category.name}`}
                                                title={`${categoryIndex + 1}. ${category.name}${
                                                    isSelected ? ' · votada' : ''
                                                }`}
                                                className={`h-2.5 rounded-full transition-all duration-300 ${
                                                    isCurrent
                                                        ? 'w-8 bg-gold'
                                                        : isSelected
                                                          ? 'w-2.5 bg-gold/60'
                                                          : 'w-2.5 bg-white/20 hover:bg-white/50'
                                                }`}
                                            />
                                        );
                                    })}
                                </div>

                                <div className="flex items-center gap-2 sm:gap-3">
                                    {currentIndex < categories.length - 1 ? (
                                        <button
                                            type="button"
                                            onClick={() => goToCategory(currentIndex + 1)}
                                            aria-label="Siguiente categoría"
                                            className="btn btn-ghost"
                                        >
                                            <span className="hidden sm:inline">Siguiente</span>
                                            <span aria-hidden="true">→</span>
                                        </button>
                                    ) : null}

                                    <button
                                        type="button"
                                        onClick={() => void handleSubmit()}
                                        disabled={submitting || locked}
                                        className={`btn ${
                                            currentIndex === categories.length - 1 ? 'btn-primary' : 'btn-ghost'
                                        }`}
                                    >
                                        {submitting ? (
                                            <>
                                                <span
                                                    className={`h-4 w-4 animate-spin rounded-full border-2 ${
                                                        currentIndex === categories.length - 1
                                                            ? 'border-gold-ink/30 border-t-gold-ink'
                                                            : 'border-white/30 border-t-white'
                                                    }`}
                                                />
                                                Enviando…
                                            </>
                                        ) : (
                                            <>
                                                <span className="hidden sm:inline">Enviar mi voto</span>
                                                <span className="sm:hidden">Enviar</span> ({selectedCount})
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
