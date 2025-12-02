import React, {useEffect, useMemo, useState} from "react";
import type {User} from "../types/user";
import {storage} from "../utils/storage.ts";
import axios from "../api/axios.ts";
import {AuthContext} from "../context/AuthContext.tsx";

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({children}) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // =======================
    // INITIAL LOAD
    // =======================
    useEffect(() => {
        const t = storage.getToken();
        const u = storage.getUser();

        if (t && u) {
            setToken(t);
            setUser(u);
        } else {
            storage.clearAuth();
        }

        setLoading(false);
    }, []);

    // =======================
    // LOGIN
    // =======================
    const login = async (email: string, password: string, remember: boolean) => {
        setLoading(true);

        try {
            const res = await axios.post("/auth/login", {email, password});

            const data = res?.data?.data;
            if (!data?.accessToken) {
                throw new Error("No token returned from server");
            }

            const accessToken = data.accessToken;

            const userData: User = {
                userId: data.userId,
                email: data.email,
                fullName: data.fullName,
                role: data.role,
            };

            if (remember) {
                storage.setTokenLocal(accessToken);
                storage.setUserLocal(userData);
            } else {
                storage.setTokenSession(accessToken);
                storage.setUserSession(userData);
            }

            setToken(accessToken);
            setUser(userData);
        } catch (error) {
            storage.clearAuth();
            setToken(null);
            setUser(null);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // =======================
    // LOGOUT
    // =======================
    const logout = () => {
        storage.clearAuth();
        setToken(null);
        setUser(null);
    };

    // =======================
    // MEMOIZED CONTEXT VALUE (SonarQube fix)
    // =======================
    const contextValue = useMemo(
        () => ({user, token, loading, login, logout}),
        [user, token, loading, login, logout]
    );

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};
