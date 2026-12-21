export interface VotingMeta {
    is_open: boolean;
    closes_at: string;
    timezone: string;
    server_time?: string;
}

export interface Nomination {
    id: number;
    name: string;
    image: string | null;
    position: number;
}

export interface Category {
    id: number;
    slug: string;
    name: string;
    position: number;
    nominations: Nomination[];
}

export interface ConfigResponse {
    voting: VotingMeta;
    categories: Category[];
}

export interface BallotStatusResponse {
    has_voted: boolean;
    is_open: boolean;
    closes_at: string;
}

export interface BallotResponse {
    message: string;
    ballot: {
        id: number;
        votes_count: number;
    };
}

export interface ResultNomination {
    id: number;
    name: string;
    votes: number;
    percentage: number;
}

export interface ResultCategory {
    id: number;
    slug: string;
    name: string;
    position: number;
    total_votes: number;
    winners: number[];
    nominations: ResultNomination[];
}

export interface ResultsResponse {
    meta: VotingMeta & {
        total_ballots: number;
    };
    categories: ResultCategory[];
}
