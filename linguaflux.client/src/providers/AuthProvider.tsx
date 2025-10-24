import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { me } from "@/api/auth";
import { AuthContext } from "../contexts/AuthContext";
import type { User } from "../types/User";

interface Props {
    children: ReactNode;
}

export const AuthProvider = ({ children }: Props) => {
    const [user, setUser] = useState<User | null>(null);
    const [authChecked, setAuthChecked] = useState(false);

    const login = async (userData: User) => {
        setUser(userData);
    };

    const logout = async () => {
        setUser(null);
    };

    useEffect(() => {
        const initState = async () => {
            try {
                const json = await me();
                if (json)
                    login(json);
            }
            catch (err) {
                throw err;
            }
            finally {
                setAuthChecked(true);
            }
        }

        initState();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuth: !!user,
                login,
                logout,
                authChecked
            }}>
            {children}
        </AuthContext.Provider>
    );
};