// src/utils/storage.ts
export const storage = {
  setToken(token: string, remember: boolean) {
    if (remember) {
      localStorage.setItem("token", token);
    } else {
      sessionStorage.setItem("token", token);
    }
  },
  getToken(): string | null {
    return localStorage.getItem("token") ?? sessionStorage.getItem("token");
  },
  clearToken() {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
  },
};
