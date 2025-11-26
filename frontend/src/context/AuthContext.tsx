// src/context/AuthContext.tsx
import React, {createContext, useEffect, useState} from "react";
import axios from "../api/axios";
import {storage} from "../utils/storage";

type User = {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
} | null;

type AuthContextType = {
    user: User;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string, remember: boolean) => Promise<void>;
    logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
                                                                          children,
                                                                      }) => {
    const [user, setUser] = useState<User>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Init: varsa token doğrula
    useEffect(() => {
        const t = storage.getToken();
        if (!t) {
            setLoading(false);
            return;
        }
        (async () => {
            setLoading(true);
            try {
                // axios instance already adds Authorization header from storage but burada doğrudan koyuyoruz
                const res = await axios.get("/auth/me", {
                    headers: {Authorization: `Bearer ${t}`},
                });
                setToken(t);
                setUser(res.data.user ?? null);
            } catch (err) {
                console.error("Token validation failed:", err);
                storage.clearToken();
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const login = async (email: string, password: string, remember: boolean) => {
        setLoading(true);
        try {
            const res = await axios.post("/auth/login", {email, password});
            const newToken = res.data.accessToken;
            if (!newToken) throw new Error("No token returned from server");
            storage.setToken(newToken, remember);
            setToken(newToken);

            // fetch user
            const me = await axios.get("/auth/me", {
                headers: {Authorization: `Bearer ${newToken}`},
            });
            setUser(me.data.user ?? null);
        } catch (err) {
            storage.clearToken();
            setToken(null);
            setUser(null);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        storage.clearToken();
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, token, loading, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
};
