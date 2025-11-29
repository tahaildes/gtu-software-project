import {createContext} from "react";
import type {User} from "../types/user";

// =======================
// CONTEXT TYPE
// =======================

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string, remember: boolean) => Promise<void>;
    logout: () => void;
}

// =======================
// CONTEXT CREATION
// =======================

export const AuthContext = createContext<AuthContextType>({
    user: null,
    token: null,
    loading: true,
    login: async () => {
    },
    logout: () => {
    },
});
