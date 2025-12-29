import type { User } from "../types/user";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

export const storage = {
  // -------------- TOKEN ----------------
  getToken: (): string | null =>
    localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),

  setTokenLocal: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.removeItem(TOKEN_KEY);
  },

  setTokenSession: (token: string): void => {
    sessionStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(TOKEN_KEY);
  },

  // -------------- USER ----------------
  getUser: (): User | null => {
    // Read user from the same storage where the token is stored
    // This prevents using stale data from localStorage when token is in sessionStorage
    const hasLocalToken = !!localStorage.getItem(TOKEN_KEY);
    const hasSessionToken = !!sessionStorage.getItem(TOKEN_KEY);

    let raw: string | null = null;

    if (hasLocalToken) {
      raw = localStorage.getItem(USER_KEY);
    } else if (hasSessionToken) {
      raw = sessionStorage.getItem(USER_KEY);
    } else {
      // No token, try both as fallback
      raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    }

    return raw ? JSON.parse(raw) : null;
  },

  setUserLocal: (user: User): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    sessionStorage.removeItem(USER_KEY);
  },

  setUserSession: (user: User): void => {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.removeItem(USER_KEY);
  },

  // -------------- CLEAR ----------------
  clearAuth: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  },
};
