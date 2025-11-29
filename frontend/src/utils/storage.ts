import type {User} from "../types/user";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

export const storage = {
    // -------------- TOKEN ----------------
    getToken: (): string | null =>
        localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),

    setTokenLocal: (token: string): void => {
        localStorage.setItem(TOKEN_KEY, token);
    },

    setTokenSession: (token: string): void => {
        sessionStorage.setItem(TOKEN_KEY, token);
    },

    // -------------- USER ----------------
    getUser: (): User | null => {
        const raw =
            localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    },

    setUserLocal: (user: User): void => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    setUserSession: (user: User): void => {
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    // -------------- CLEAR ----------------
    clearAuth: (): void => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
    }
};