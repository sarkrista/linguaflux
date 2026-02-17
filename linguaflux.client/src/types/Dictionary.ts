import type { Author } from "./User";

export const Languages = {
    JP: { html: 'JP', label: 'Japanese 🇯🇵' },
    KR: { html: 'KR', label: 'Korean 🇰🇷' },
    DE: { html: 'DE', label: 'German 🇩🇪' },
    CN: { html: 'CN', label: 'Chinese 🇨🇳' },
    US: { html: 'US', label: 'English 🇺🇸' },
    FR: { html: 'FR', label: 'French 🇫🇷' },
    ES: { html: 'ES', label: 'Spanish 🇪🇸' }
} as const;

export type LanguageCode = keyof typeof Languages;

export interface Term {
    // id: number;
    value: string;
    example: string;
    definition: string;
    translation: string;
    renderKey?: string;
}

export interface Dictionary {
    id: number;
    name: string;
    author: Author;
    created: Date;
    updated: Date;
    progress: number;
    isPublic: boolean;
    origin: Dictionary | null;
    targetLanguage: LanguageCode | null;
    terms: Term[] | null;
    countOfTerms: number;
}

export interface GetDictionaryRequest {
    id: number;
}

export interface GetDictionaryResponse {
    id: number;
    name: string;
    authorName: string;
    created: bigint;
    updated: bigint;
    progress: number;
    isPublic: boolean;
    origin: number | null;
    targetLanguage: string;
    terms: Term[] | null;
    countOfTerms: number;
}

export interface CreateDictionaryRequest {
    isPublic: boolean;
    name: string;
    targetLanguage?: LanguageCode | null;
}

export interface CreateDictionaryResponse {
    id: number;
    created: bigint;
    updated: bigint;
    progress: number;
    authorName: string;
    name: string;
    origin: number | null;
    terms: Term[] | null;
    countOfTerms: number;
    targetLanguage: string;
    isPublic: boolean;
}

export interface PatchDictionaryRequest {
    name?: string;
    targetLanguage?: LanguageCode | null;
    isPublic?: boolean;
}

export interface DeleteDictionaryRequest {
    id: number;
}

export interface Notes {
    content: string;
}

export interface GetNotesResponse {
    content: string;
}

export interface SetNotesRequest {
    content: string;
}

export interface Term {
    value: string;
    definition: string;
    example: string;
    translation: string;
}

export interface SetTermsRequest {
    terms: Term[];
}

export interface GetTermResponse {
    value: string;
    definition: string;
    example: string;
    translation: string;
}
