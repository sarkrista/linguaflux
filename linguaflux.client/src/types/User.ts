export interface User {
    userName: string;
    email: string;
}

export interface Author {
    userName: string;
}

export interface AuthContextType {
    user: User | null;
    isAuth: boolean;
    authChecked: boolean;
    login: (data: User) => void;
    logout: () => void;
}

export interface CreateUserRequest {
    userName: string;
    email: string;
    password: string;
}

export interface CreateUserResponse {
    user: User;
}

export interface LoginUserRequest {
    email: string;
    password: string;
}

export interface LoginUserResponse {
    user: User;
}