import { Link, usePage } from '@inertiajs/react';
import { WheelIcon } from './icons';

export default function NavBar() {
    const { url } = usePage();
    const isResults = url.startsWith('/resultados');

    const linkClass = (active: boolean) =>
        `rounded-full px-3 py-2 text-xs font-medium whitespace-nowrap transition sm:px-4 sm:text-sm ${
            active ? 'text-gold' : 'text-white/60 hover:text-white'
        }`;

    return (
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-black/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
                <Link href="/" className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 text-gold">
                        <WheelIcon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                        <span className="block text-sm leading-tight font-semibold tracking-tight whitespace-nowrap text-white">
                            LLANTA AWARDS
                        </span>
                        <span className="label-caps mt-0.5 block text-[10px] tracking-[0.28em] text-gold">
                            2026
                        </span>
                    </span>
                </Link>

                <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Navegación principal">
                    <Link href="/" className={linkClass(!isResults)}>
                        Votar
                    </Link>
                    <Link href="/resultados" className={linkClass(isResults)}>
                        <span className="sm:hidden">Resultados</span>
                        <span className="hidden sm:inline">Resultados en vivo</span>
                    </Link>
                </nav>
            </div>
        </header>
    );
}
