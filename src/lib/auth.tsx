import * as React from "react";
import { loginUser, type Role, type LoginResponse } from "./api";

export type { Role };
export type AuthUser = LoginResponse;

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "vct.auth.user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);

  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = React.useCallback(async (username: string, password: string) => {
    const data = await loginUser(username, password);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
  }, []);



  const logout = React.useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      // UI-only hint. Authorization MUST be enforced server-side via the Bearer
      // token validated by the FastAPI backend. Never trust this flag for security.
      isAdmin: user?.privilegios === "Admin",
      login,
      logout,
    }),
    [user, login, logout],
  );


  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
