import { HTTP_METHOD } from "@/types/api";
import { request } from "./apiService";
import type { CreateUserRequest, LoginUserRequest, User } from "@/types/User";

export async function login(userDto: LoginUserRequest) {
    await request('/auth/login', true, {
        method: HTTP_METHOD.POST,
        body: JSON.stringify({ ...userDto })
    });
}

export async function register(userDto: CreateUserRequest) {
    await request('/auth/register', true, {
        method: HTTP_METHOD.POST,
        body: JSON.stringify({ ...userDto })
    });
}

export async function me(): Promise<User | null> {
    const json = await request<User | null>('/auth/me', true, {
        method: HTTP_METHOD.GET
    });

    return json;
}

export async function logout() {
    await request('/auth/logout', true, {
        method: HTTP_METHOD.POST
    });
}

export default { login, register, me, logout };