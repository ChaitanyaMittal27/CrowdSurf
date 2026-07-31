import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { requestJson } from "../lib/api";
import {
  type AuthResponse,
  type LoginFormValues,
  type RegisterFormValues,
} from "../types/auth";

type AuthContextValue = {
  session: AuthResponse | null;
  login: (values: LoginFormValues) => Promise<void>;
  register: (values: RegisterFormValues) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    async function restoreSession() {
      try {
        const currentSession =
          await requestJson<AuthResponse>("/api/auth/me");
        if (!isCancelled) setSession(currentSession);
      } catch {
        if (!isCancelled) setSession(null);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    void restoreSession();

    return () => {
      isCancelled = true;
    };
  }, []);

  async function login(values: LoginFormValues) {
    const nextSession = await requestJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(values),
    });
    setSession(nextSession);
  }

  async function register(values: RegisterFormValues) {
    const nextSession = await requestJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(values),
    });
    setSession(nextSession);
  }

  function logout() {
    setSession(null);
    void requestJson("/api/auth/logout", { method: "POST" }).catch(() => {});
  }

  return (
    <AuthContext.Provider
      value={{ session, login, register, logout, isLoading }}
    >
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
