// temp solution to solve the merge conflicts
// will refactor to new frontend in separate branch

import { useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import "./App.css";
import AuthPage from "./components/AuthPage";
import Home from "./pages/Home";
import EventPage from "./pages/EventPage";
import { requestJson } from "./lib/api";
import {
  AUTH_STORAGE_KEY,
  type AuthResponse,
  type LoginFormValues,
  type Mode,
  type RegisterFormValues,
} from "./types/auth";

function readStoredSession(): AuthResponse | null {
  const rawSession = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawSession) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawSession) as Partial<AuthResponse>;
    if (parsed && typeof parsed.token === "string" && parsed.user && typeof parsed.user.id === "string") {
      return parsed as AuthResponse;
    }
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
  return null;
}

function App() {
  const [mode, setMode] = useState<Mode>("login");
  const [session, setSession] = useState<AuthResponse | null>(() => readStoredSession());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function saveSession(nextSession: AuthResponse) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setError(null);
  }

  async function handleLogin(values: LoginFormValues) {
    setIsSubmitting(true);
    setError(null);
    try {
      const nextSession = await requestJson<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      saveSession(nextSession);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegister(values: RegisterFormValues) {
    setIsSubmitting(true);
    setError(null);
    try {
      const nextSession = await requestJson<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
      saveSession(nextSession);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!session) {
    return (
      <AuthPage
        mode={mode}
        error={error}
        isSubmitting={isSubmitting}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setError(null);
        }}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events/:eventId" element={<EventPage />} />
    </Routes>
  );
}

export default App;
