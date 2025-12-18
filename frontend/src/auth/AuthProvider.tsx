// src/context/AuthProvider.tsx
import React, { useEffect, useMemo, useState } from "react";
import type { User } from "../types/user";
import { storage } from "../utils/storage";
import { AuthContext } from ".././context/AuthContext";
import { jwtDecode } from "jwt-decode";

interface AuthProviderProps {
  children: React.ReactNode;
}

interface TokenPayload {
  sub?: string;
  userId?: number;
  email: string;
  fullName: string;
  role: string;
  profilePhotoUrl?: string;
  donation_points?: number;
  reserved_points?: number;
  department?: string;
  memberSince?: number;
  iat?: number;
  exp?: number;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshTimeoutRef = React.useRef<number | null>(null);

  const clearRefreshTimer = () => {
    if (refreshTimeoutRef.current) {
      window.clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }
  };

  const applyTokenToApi = (t: string | null) => {
    if (t) {
      // API default Authorization header
      import("../api/axios").then(({ default: api }) => {
        api.defaults.headers.common["Authorization"] = `Bearer ${t}`;
      });
    } else {
      import("../api/axios").then(({ default: api }) => {
        delete api.defaults.headers.common["Authorization"];
      });
    }
  };

  const refreshToken = async () => {
    try {
      const { default: api } = await import("../api/axios");
      const res = await api.post("/auth/refresh");
      const data = res?.data?.data ?? res?.data;
      const accessToken: string =
        data?.accessToken ?? data?.token ?? data?.access_token;
      if (!accessToken) throw new Error("No token returned from refresh");

      const userFromToken = parseToken(accessToken);
      if (!userFromToken) throw new Error("Invalid token from refresh");

      // persist where previous token was stored
      if (localStorage.getItem("auth_token")) {
        storage.setTokenLocal(accessToken);
        storage.setUserLocal(userFromToken);
      } else {
        storage.setTokenSession(accessToken);
        storage.setUserSession(userFromToken);
      }

      setToken(accessToken);
      setUser(userFromToken);
      applyTokenToApi(accessToken);
      scheduleRefresh(accessToken);
    } catch (e) {
      logout();
    }
  };

  const scheduleRefresh = (t: string) => {
    clearRefreshTimer();
    try {
      const decoded: any = jwtDecode(t);
      const exp = decoded?.exp ? decoded.exp * 1000 : null;
      if (!exp) return;
      const now = Date.now();
      // refresh 60 seconds before expiry
      let refreshAt = exp - 60000;
      if (refreshAt <= now) {
        refreshAt = now + 1000;
      }
      const delay = Math.max(1000, refreshAt - now);
      refreshTimeoutRef.current = window.setTimeout(() => {
        void refreshToken();
      }, delay) as unknown as number;
    } catch (e) {
      // ignore
    }
  };

  const parseToken = (t: string) => {
    try {
      const decoded = jwtDecode<TokenPayload>(t);
      // userId claim veya sub claim'inden al
      const userId =
        decoded.userId ?? (decoded.sub ? parseInt(decoded.sub, 10) : undefined);
      const userFromToken: User = {
        userId: userId,
        email: decoded.email,
        fullName: decoded.fullName,
        role: decoded.role,
        profilePhotoUrl: decoded.profilePhotoUrl ?? null,
        donationPoints: decoded.donation_points ?? 0,
        reservedPoints: decoded.reserved_points ?? 0,
        department: decoded.department ?? null,
        memberSince: decoded.memberSince ?? undefined,
      };
      return userFromToken;
    } catch (err) {
      console.error("Invalid token:", err);
      return null;
    }
  };

  useEffect(() => {
    setLoading(true);
    const t = storage.getToken(); // localStorage / sessionStorage
    if (!t) {
      storage.clearAuth();
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    const userFromToken = parseToken(t);
    if (!userFromToken) {
      storage.clearAuth();
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    setToken(t);
    setUser(userFromToken);
    applyTokenToApi(t);
    storage.setUserLocal(userFromToken); // güncel user’ı localStorage’a kaydet
    scheduleRefresh(t);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, remember: boolean) => {
    setLoading(true);
    try {
      const { default: api } = await import("../api/axios");
      const res = await api.post("/auth/login", { email, password });
      const data = res?.data?.data ?? res?.data;

      const accessToken: string =
        data?.accessToken ?? data?.token ?? data?.access_token;
      if (!accessToken) throw new Error("No token returned from server");

      const userFromToken = parseToken(accessToken);
      if (!userFromToken) throw new Error("Invalid token");

      if (remember) {
        storage.setTokenLocal(accessToken);
        storage.setUserLocal(userFromToken);
      } else {
        storage.setTokenSession(accessToken);
        storage.setUserSession(userFromToken);
      }

      setToken(accessToken);
      setUser(userFromToken);
      applyTokenToApi(accessToken);
      scheduleRefresh(accessToken);
    } catch (err) {
      console.error(err);
      storage.clearAuth();
      setToken(null);
      setUser(null);
      applyTokenToApi(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearRefreshTimer();
    storage.clearAuth();
    setToken(null);
    setUser(null);
    applyTokenToApi(null);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      storage.setUserLocal(updated);
      return updated;
    });
  };

  const refreshUser = async () => {
    try {
      // Import getMe service
      const { getMe } = await import("../api/userService");
      const profile = await getMe();

      // Map UserProfileResponse to User type
      const refreshedUser: User = {
        userId: profile.id,
        email: profile.email,
        fullName: profile.fullName,
        role: user?.role ?? "USER", // Keep existing role, not in /me response
        profilePhotoUrl: profile.profilePhotoUrl ?? null,
        donationPoints: profile.donationPoints ?? 0,
        reservedPoints: profile.reservedPoints ?? 0,
        department: profile.department ?? null,
        memberSince: user?.memberSince, // Keep existing memberSince
      };


      console.log("refreshUser: Updated profile photo URL:", refreshedUser.profilePhotoUrl);
      setUser(refreshedUser);

      // Update storage based on where the token is stored
      // Check localStorage first
      const hasLocalToken = !!localStorage.getItem("auth_token");
      const hasSessionToken = !!sessionStorage.getItem("auth_token");

      if (hasLocalToken) {
        storage.setUserLocal(refreshedUser);
        console.log("refreshUser: Updated localStorage");
      }
      if (hasSessionToken) {
        storage.setUserSession(refreshedUser);
        console.log("refreshUser: Updated sessionStorage");
      }

      // If somehow no token but we got here, update both to be safe
      if (!hasLocalToken && !hasSessionToken) {
        console.warn("refreshUser: No token found in storage, updating both");
        storage.setUserLocal(refreshedUser);
        storage.setUserSession(refreshedUser);
      }
    } catch (err) {
      console.error("Failed to refresh user:", err);
      // Don't throw - silently fail to avoid disrupting user experience
    }
  };

  // listen for global unauthorized events from axios
  useEffect(() => {
    const handler = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handler as EventListener);
    return () =>
      window.removeEventListener("auth:unauthorized", handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contextValue = useMemo(
    () => ({ user, token, loading, login, logout, updateUser, refreshUser }),
    [user, token, loading]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
