"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserSession } from "@/types";

interface AuthContextValue {
  user: UserSession | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: (user: UserSession | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchSessionUser(signal?: AbortSignal): Promise<UserSession | null> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store", signal });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: UserSession | null };
    return data.user;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const nextUser = await fetchSessionUser(controller.signal);
    window.clearTimeout(timer);
    setUser(nextUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    void fetchSessionUser(controller.signal).then((nextUser) => {
      window.clearTimeout(timer);
      if (active) {
        setUser(nextUser);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
