import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

void createInertiaApp({
    title: (title) => (title ? `${title} · LLANTA AWARDS 2026` : 'LLANTA AWARDS 2026'),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ) as unknown as Promise<ComponentType>,
    setup({ el, App, props }) {
        if (!el) {
            throw new Error('No se encontró el elemento raíz de Inertia.');
        }

        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#F5C451',
    },
});
