const API_URL = import.meta.env.VITE_API_URL;

export async function request<T>(
    endpoint: string,
    useAuth: boolean = false,
    options: RequestInit
): Promise<T | null> {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: useAuth ? 'include' : 'same-origin',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    // Catch http errors
    const json = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(json?.message || `HTTP ${res.status} ${res.statusText}: ${json?.title}`);
    }

    if (res.status == 204) return null;

    let data: T;

    // Catch type conversion errors
    try {
        data = json;
    }
    catch (err: any) {
        throw err;
    }

    return data;
}