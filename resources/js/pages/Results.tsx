import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import Countdown from '../components/Countdown';
import Footer from '../components/Footer';
import NavBar from '../components/NavBar';
import ResultCategoryCard from '../components/ResultCategoryCard';
import { AlertIcon } from '../components/icons';
import { ApiError, getResults } from '../lib/api';
import type { ResultsResponse } from '../types';

const POLL_INTERVAL_MS = 7000;

export default function Results() {
    const [data, setData] = useState<ResultsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [nowTick, setNowTick] = useState(() => Date.now());
    const [reloadKey, setReloadKey] = useState(0);

    const loadResults = useCallback(async (silent: boolean): Promise<void> => {
        try {
            const response = await getResults();
            setData(response);
            setError(null);
            setLastUpdated(new Date());
        } catch (caught) {
            if (!silent) {
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'No pudimos cargar los resultados. Inténtalo de nuevo en unos segundos.',
                );
            }
        } finally {
            if (!silent) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        setLoading(true);
        void loadResults(false);
    }, [loadResults, reloadKey]);

    useEffect(() => {
        const pollId = window.setInterval(() => void loadResults(true), POLL_INTERVAL_MS);

        return () => window.clearInterval(pollId);
    }, [loadResults]);

    useEffect(() => {
        const tickId = window.setInterval(() => setNowTick(Date.now()), 1000);

        return () => window.clearInterval(tickId);
    }, []);

    if (loading && !data) {
        return (
            <div className="flex min-h-screen flex-col">
                <NavBar />
                <main className="flex flex-1 items-center justify-center px-4 py-20">
                    <div className="surface w-full max-w-md p-8 text-center">
                        <span className="mx-auto block h-6 w-6 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
                        <p className="mt-5 text-base font-semibold text-white">Contando votos…</p>
                        <p className="mt-1 text-sm text-white/50">Cargando resultados en vivo.</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="flex min-h-screen flex-col">
                <NavBar />
                <main className="flex flex-1 items-center justify-center px-4 py-20">
                    <div className="w-full max-w-md rounded-2xl border border-rose-400/20 bg-rose-400/[0.04] p-8 text-center">
                        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-rose-400/20 text-rose-300">
                            <AlertIcon className="h-5 w-5" />
                        </span>
                        <p className="mt-5 text-base font-semibold text-white">No pudimos cargar los resultados</p>
                        <p className="mt-2 text-sm text-white/60">{error}</p>
                        <button
                            type="button"
                            onClick={() => setReloadKey((key) => key + 1)}
                            className="btn btn-primary mt-6"
                        >
                            Reintentar
                        </button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!data) {
        return null;
    }

    const isOpen = data.meta.is_open;
    const secondsSinceUpdate = lastUpdated
        ? Math.max(0, Math.floor((nowTick - lastUpdated.getTime()) / 1000))
        : null;
    const closesLabel = new Intl.DateTimeFormat('es-PE', {
        dateStyle: 'long',
        timeStyle: 'short',
    }).format(new Date(data.meta.closes_at));

    return (
        <div className="flex min-h-screen flex-col">
            <NavBar />

            <main className="flex-1">
                <section className="relative border-b border-white/[0.06]">
                    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="animate-fade-up max-w-3xl">
                                <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.06] px-3 py-1 text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            isOpen ? 'animate-pulse-soft bg-emerald-300' : 'bg-rose-300'
                                        }`}
                                    />
                                    {isOpen ? 'Resultados en vivo' : 'Resultados finales'}
                                </p>

                                <h1 className="mt-4 font-display text-3xl leading-tight font-semibold tracking-tight text-balance text-white sm:text-4xl lg:text-5xl">
                                    {isOpen ? (
                                        <>
                                            Así van los <span className="text-gold">LLANTA AWARDS</span> 2026
                                        </>
                                    ) : (
                                        <>
                                            Resultados finales de los{' '}
                                            <span className="text-gold">LLANTA AWARDS</span> 2026
                                        </>
                                    )}
                                </h1>

                                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
                                    {isOpen
                                        ? 'Los votos se actualizan automáticamente cada pocos segundos. Los empates se comparten: si dos nominados empatan en el primer puesto, ambos ganan.'
                                        : `La votación cerró el ${closesLabel} (tu hora local). Estos son los resultados definitivos; los empates se comparten.`}
                                </p>

                                <div className="mt-5 flex flex-wrap items-center gap-2">
                                    <span className="chip">
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${
                                                isOpen ? 'animate-pulse-soft bg-emerald-300' : 'bg-white/40'
                                            }`}
                                        />
                                        {isOpen ? 'Actualizando en vivo' : 'Votación cerrada'}
                                    </span>
                                    {secondsSinceUpdate !== null ? (
                                        <span className="chip tabular-nums">
                                            Actualizado hace {secondsSinceUpdate}s
                                        </span>
                                    ) : null}
                                    {isOpen ? (
                                        <Link href="/" className="btn btn-primary text-xs">
                                            Ir a votar
                                        </Link>
                                    ) : null}
                                </div>
                            </div>

                            <div
                                className="animate-fade-up grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:w-[26rem]"
                                style={{ animationDelay: '100ms' }}
                            >
                                <div className="surface p-4">
                                    <p className="text-2xl font-semibold text-white tabular-nums">
                                        {data.meta.total_ballots}
                                    </p>
                                    <p className="label-caps mt-1 text-[10px]">papeletas enviadas</p>
                                </div>
                                <div className="surface p-4">
                                    <p className="text-2xl font-semibold text-white tabular-nums">
                                        {data.categories.length}
                                    </p>
                                    <p className="label-caps mt-1 text-[10px]">categorías activas</p>
                                </div>
                                <div className="surface col-span-2 p-4 sm:col-span-1">
                                    <p className="text-base font-semibold text-gold">
                                        {isOpen ? 'Abierta' : 'Finalizada'}
                                    </p>
                                    <p className="label-caps mt-1 text-[10px]">
                                        {isOpen ? `Cierra el ${closesLabel}` : 'Resultados definitivos'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {isOpen ? (
                            <div className="mt-8 max-w-md">
                                <p className="label-caps mb-2">Tiempo restante para votar</p>
                                <Countdown closesAt={data.meta.closes_at} />
                            </div>
                        ) : null}
                    </div>
                </section>

                <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
                    <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="label-caps text-gold">Conteo por categoría</p>
                            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                ¿Quién se lleva la llanta?
                            </h2>
                        </div>
                        <p className="text-xs text-white/40">
                            Solo se muestran categorías con 2 o más nominaciones.
                        </p>
                    </div>

                    {error ? (
                        <p
                            role="alert"
                            className="mb-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3.5 py-2.5 text-sm font-medium text-rose-200"
                        >
                            {error}
                        </p>
                    ) : null}

                    {data.categories.length === 0 ? (
                        <div className="surface p-10 text-center text-sm text-white/40">
                            Todavía no hay categorías con nominaciones suficientes.
                        </div>
                    ) : (
                        <div className="grid gap-5 lg:grid-cols-2">
                            {data.categories.map((category, index) => (
                                <ResultCategoryCard key={category.id} category={category} index={index} />
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
}
