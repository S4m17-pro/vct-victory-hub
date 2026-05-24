import * as React from "react";

export type Role = "Admin" | "Auditor";

export interface AuthUser {
  username: string;
  privilegios: Role;
  token?: string;
}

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
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  const login = React.useCallback(async (username: string, password: string) => {
    // TODO: replace mock with real call to POST /auth/login
    // const res = await fetch(`${API_BASE_URL}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password_hash: password }) });
    // if (!res.ok) throw new Error("Credenciales inválidas");
    // const data: AuthUser = await res.json();

    await new Promise((r) => setTimeout(r, 400));
    if (!username || !password) throw new Error("Credenciales inválidas");
    const role: Role = username.toLowerCase().includes("admin") ? "Admin" : "Auditor";
    const data: AuthUser = { username, privilegios: role, token: "mock-token" };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setUser(data);
  }, []);

  const logout = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.privilegios === "Admin",
      login,
      logout,
    }),
    [user, login, logout],
  );

  if (!hydrated) return null;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
