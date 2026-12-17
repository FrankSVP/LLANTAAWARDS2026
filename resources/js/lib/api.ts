import type {
    BallotResponse,
    BallotStatusResponse,
    ConfigResponse,
    ResultsResponse,
} from '../types';

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

function csrfToken(): string {
    return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
    let response: Response;

    try {
        response = await fetch(url, {
            credentials: 'same-origin',
            ...options,
        });
    } catch {
        throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.', 0);
    }

    const rawBody = await response.text();
    let payload: unknown = null;

    if (rawBody !== '') {
        try {
            payload = JSON.parse(rawBody);
        } catch {
            payload = null;
        }
    }

    if (!response.ok) {
        const data = payload as { message?: string; errors?: Record<string, string[]> } | null;
        const firstFieldError = data?.errors ? Object.values(data.errors).flat()[0] : undefined;

        let message = firstFieldError ?? data?.message ?? 'Ocurrió un error inesperado. Inténtalo de nuevo.';

        if (response.status === 419) {
            message = 'Tu sesión expiró. Recarga la página e inténtalo de nuevo.';
        }

        if (response.status === 429) {
            message = 'Demasiados intentos. Espera un momento antes de volver a intentar.';
        }

        throw new ApiError(message, response.status);
    }

    return payload as T;
}

function jsonHeaders(): HeadersInit {
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-TOKEN': csrfToken(),
    };
}

export function getConfig(): Promise<ConfigResponse> {
    return request('/api/config', {
        headers: { Accept: 'application/json' },
    });
}

export function getBallotStatus(): Promise<BallotStatusResponse> {
    return request('/api/ballots/status', {
        headers: { Accept: 'application/json' },
    });
}

export function submitBallot(votes: Record<number, number>): Promise<BallotResponse> {
    return request('/api/ballots', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify({ votes }),
    });
}

export function getResults(): Promise<ResultsResponse> {
    return request('/api/results', {
        headers: { Accept: 'application/json' },
    });
}
