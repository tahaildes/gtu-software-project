import { createContext } from "react";
import type { User } from "../types/user";

export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isProfileLoading: boolean;
  profileError: Error | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  isProfileLoading: false,
  profileError: null,
  login: async () => { },
  logout: () => { },
  updateUser: () => { },
  refreshUser: async () => { },
});
