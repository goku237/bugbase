"use client";

import { createContext, useState, useEffect, useCallback } from "react";
import { getMe } from "@/api/auth.api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (!token) {
      const t = setTimeout(() => {
        if (active) setLoading(false);
      }, 0);
      return () => {
        active = false;
        clearTimeout(t);
      };
    }

    getMe()
      .then((res) => {
        if (active) setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem("token");
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback((res) => {
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
    return null;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
