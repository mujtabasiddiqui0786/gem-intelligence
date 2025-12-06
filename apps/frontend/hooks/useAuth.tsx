"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api-client";
import { clearTokens, getAccessToken, setAccessToken } from "../lib/tokenManager";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  status: AuthStatus;
  accessToken: string | null;
  user: any | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { email: string; password: string; name: string; organisationName: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [accessToken, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    const token = res.data?.data?.tokens?.accessToken;
    if (token) {
      setAccessToken(token);
      setTokenState(token);
      setUser(res.data?.data?.user || null);
      setStatus("authenticated");
    }
  };

  const register = async (payload: { email: string; password: string; name: string; organisationName: string }) => {
    await api.post("/auth/register", payload);
  };

  const logout = () => {
    clearTokens();
    setTokenState(null);
    setUser(null);
    setStatus("unauthenticated");
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  };

  useEffect(() => {
    const existing = getAccessToken();
    if (existing) {
      setTokenState(existing);
      setStatus("authenticated");
      return;
    }
    const tryRefresh = async () => {
      try {
        const res = await api.post("/auth/refresh");
        const token = res.data?.data?.accessToken;
        if (token) {
          setAccessToken(token);
          setTokenState(token);
          setStatus("authenticated");
          return;
        }
      } catch {
        // ignore
      }
      setStatus("unauthenticated");
    };
    tryRefresh();
  }, []);

  return (
    <AuthContext.Provider value={{ status, accessToken, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

