import { createContext, useContext, useState, type ReactNode } from "react";
import { requestJson } from "../lib/api";
import {
  AUTH_STORAGE_KEY,
  type AuthResponse,
  type LoginFormValues,
  type RegisterFormValues,
} from "../types/auth";

type AuthContextValue = {
  session: AuthResponse | null;
  login: (values: LoginFormValues) => Promise<void>;
  register: (values: RegisterFormValues) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredSession(): AuthResponse | null {
  const rawSession = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawSession) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawSession) as Partial<AuthResponse>;
    if (
      parsed &&
      typeof parsed.token === "string" &&
      parsed.user &&
      typeof parsed.user.id === "string"
    ) {
      return parsed as AuthResponse;
    }
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(() =>
    readStoredSession(),
  );

  function saveSession(nextSession: AuthResponse) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }

  async function login(values: LoginFormValues) {
    const nextSession = await requestJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(values),
      credentials: "include",
    });
    saveSession(nextSession);
  }

  async function register(values: RegisterFormValues) {
    const nextSession = await requestJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(values),
      credentials: "include",
    });
    saveSession(nextSession);
  }

  function logout() {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ session, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
