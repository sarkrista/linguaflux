import type { CreateDictionaryResponse, Dictionary, GetDictionaryResponse, LanguageCode } from "@/types/Dictionary";
import { dotNetTicksToDate } from "./typesMapper";

export function getResponseToDictionary(dto: GetDictionaryResponse | null): Dictionary | null {
    return dto == null ? null : {
        ...dto,
        author: {
            userName: dto.authorName
        },
        origin: null,
        terms: null,
        targetLanguage: dto.targetLanguage as LanguageCode,
        created: dotNetTicksToDate(dto.created),
        updated: dotNetTicksToDate(dto.updated)
    };
}

export function createResponseToDictionary(dto: CreateDictionaryResponse | null): Dictionary | null {
    return dto == null ? null : {
        ...dto,
        author: {
            userName: dto.authorName
        },
        origin: null,
        terms: null,
        targetLanguage: dto.targetLanguage as LanguageCode,
        created: dotNetTicksToDate(dto.created),
        updated: dotNetTicksToDate(dto.updated)
    };
}
