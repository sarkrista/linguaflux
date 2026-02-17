import type { CreateDictionaryRequest, CreateDictionaryResponse, Dictionary, GetDictionaryResponse, Notes, PatchDictionaryRequest, SetNotesRequest, SetTermsRequest, Term } from "@/types/Dictionary";
import { request } from "./apiService";
import { HTTP_METHOD, OperationType } from "@/types/api";
import { objectToPatchDoc } from "./utils/patchDocUtils";
import { createResponseToDictionary, getResponseToDictionary } from "./utils/dictionaryMappers";

type PageRequest =
    | { page: number; size: number; }
    | {};

export async function getAll(params: PageRequest): Promise<Dictionary[]> {
    const url =
        'page' in params
            ? `/dictionaries?page=${params.page}&size=${params.size}`
            : '/dictionaries';

    const json = await request<GetDictionaryResponse[]>(url, true, {
        method: HTTP_METHOD.GET
    });

    return (json ?? [])
        .map(getResponseToDictionary)
        .filter(dto => dto != null);
}

export async function getAllPublic(params: PageRequest): Promise<Dictionary[]> {
    const url =
        'page' in params
            ? '/dictionaries/public?page=' + params.page + '&size=' + params.size
            : '/dictionaries/public';

    const json = await request<GetDictionaryResponse[]>(url, true, {
        method: HTTP_METHOD.GET
    });

    return (json ?? [])
        .map(getResponseToDictionary)
        .filter(dto => dto != null);
}

export async function getById(id: number): Promise<Dictionary | null> {
    const json = await request<GetDictionaryResponse>('/dictionaries/' + id, true, {
        method: HTTP_METHOD.GET
    });

    return getResponseToDictionary(json);
}

export async function create(dictionaryDto: CreateDictionaryRequest): Promise<Dictionary | null> {
    const dto = await request<CreateDictionaryResponse>('/dictionaries', true, {
        method: HTTP_METHOD.POST,
        body: JSON.stringify({ ...dictionaryDto })
    });

    return createResponseToDictionary(dto);
}

export async function patchById(id: number, dictionaryDto: PatchDictionaryRequest) {
    const json = await request('/dictionaries/' + id, true, {
        method: HTTP_METHOD.PATCH,
        body: JSON.stringify(objectToPatchDoc(OperationType.Replace, dictionaryDto))
    });

    return json;
}

export async function deleteById(id: number) {
    await request('/dictionaries/' + id, true, {
        method: HTTP_METHOD.DELETE
    });
}

export async function count(): Promise<number> {
    const json = await request<number>('/dictionaries/count', true, {
        method: HTTP_METHOD.GET
    });

    return json ?? 0;
}

export async function countOfPublic(): Promise<number> {
    const json = await request<number>('/dictionaries/public/count', true, {
        method: HTTP_METHOD.GET
    });

    return json ?? 0;
}

export async function getNotes(dictionaryId: number): Promise<Notes | null> {
    const json = await request<Notes | null>(
        `/dictionaries/${dictionaryId}/notes`, true, {
        method: HTTP_METHOD.GET
    });

    return json;
}

export async function setNotes(dictionaryId: number, notesDto: SetNotesRequest) {
    await request(
        `/dictionaries/${dictionaryId}/notes`, true, {
        body: JSON.stringify({ ...notesDto }),
        method: HTTP_METHOD.PUT
    });
}

export async function getTerms(dictionaryId: number): Promise<Term[]> {
    const json = await request<Term[]>(
        `/dictionaries/${dictionaryId}/terms`, true, {
        method: HTTP_METHOD.GET
    });

    return (json ?? [])
        .map(term => ({
            ...term, renderKey: crypto.randomUUID()
        }));
}

export async function patchTerms(dictionaryId: number, termsDtos: SetTermsRequest) {
    const json = await request('/dictionaries/' + dictionaryId, true, {
        method: HTTP_METHOD.PATCH,
        body: JSON.stringify(objectToPatchDoc(OperationType.Replace, termsDtos))
    });

    return json;
}

export default { getAll, getById, count, countOfPublic, getAllPublic, create, patchById, deleteById };