import { useEffect, useState } from 'react'
import './App.css'
import AuthPage from './components/AuthPage'
import HomePage from './components/HomePage'
import { requestJson } from './lib/api'
import {
  AUTH_STORAGE_KEY,
  type AuthResponse,
  type LoginFormValues,
  type Mode,
  type RegisterFormValues,
} from './types/auth'

function readStoredSession(): AuthResponse | null {
  const rawSession = window.localStorage.getItem(AUTH_STORAGE_KEY)
  if (!rawSession) {
    return null
  }

  try {
    const parsed = JSON.parse(rawSession) as Partial<AuthResponse>
    if (
      parsed &&
      typeof parsed.token === 'string' &&
      parsed.user &&
      typeof parsed.user.id === 'string'
    ) {
      return parsed as AuthResponse
    }
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  return null
}

function App() {
  const [mode, setMode] = useState<Mode>('login')
  const [session, setSession] = useState<AuthResponse | null>(() => readStoredSession())
  const [pathname, setPathname] = useState(window.location.pathname || '/auth')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname || '/auth')
    }

    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  function navigate(nextPath: string) {
    if (window.location.pathname === nextPath) {
      return
    }

    window.history.replaceState({}, '', nextPath)
    setPathname(nextPath)
  }

  useEffect(() => {
    if (session && pathname !== '/') {
      navigate('/')
      return
    }

    if (!session && pathname !== '/auth') {
      navigate('/auth')
    }
  }, [pathname, session])

  function saveSession(nextSession: AuthResponse) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    setError(null)
  }

  async function handleLogin(values: LoginFormValues) {
    setIsSubmitting(true)
    setError(null)

    try {
      const nextSession = await requestJson<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      })

      saveSession(nextSession)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleRegister(values: RegisterFormValues) {
    setIsSubmitting(true)
    setError(null)

    try {
      const nextSession = await requestJson<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      })

      saveSession(nextSession)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
    setSession(null)
    setMode('login')
    navigate('/auth')
  }

  if (!session) {
    return (
      <AuthPage
        mode={mode}
        error={error}
        isSubmitting={isSubmitting}
        onModeChange={(nextMode) => {
          setMode(nextMode)
          setError(null)
        }}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    )
  }

  return <HomePage session={session} onLogout={handleLogout} />
}

export default App
