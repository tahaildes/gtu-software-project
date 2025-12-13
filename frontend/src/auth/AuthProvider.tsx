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
  department?: string;
  memberSince?: number;
  iat?: number;
  exp?: number;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

  const parseToken = (t: string) => {
    try {
      const decoded = jwtDecode<TokenPayload>(t);
      // userId claim veya sub claim'inden al
      const userId = decoded.userId ?? (decoded.sub ? parseInt(decoded.sub, 10) : undefined);
      const userFromToken: User = {
        userId: userId,
        email: decoded.email,
        fullName: decoded.fullName,
        role: decoded.role,
        profilePhotoUrl: decoded.profilePhotoUrl ?? null,
        donationPoints: decoded.donation_points ?? 0,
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
    storage.clearAuth();
    setToken(null);
    setUser(null);
    applyTokenToApi(null);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      storage.setUserLocal(updated);
      return updated;
    });
  };

  const contextValue = useMemo(
    () => ({ user, token, loading, login, logout, updateUser }),
    [user, token, loading]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
