import { useState, type FormEvent } from 'react'
import {
  emptyLoginForm,
  emptyRegisterForm,
  type LoginFormValues,
  type Mode,
  type RegisterFormValues,
} from '../types/auth'

type AuthPageProps = {
  mode: Mode
  error: string | null
  isSubmitting: boolean
  onModeChange: (mode: Mode) => void
  onLogin: (values: LoginFormValues) => Promise<void>
  onRegister: (values: RegisterFormValues) => Promise<void>
}

function AuthPage({
  mode,
  error,
  isSubmitting,
  onModeChange,
  onLogin,
  onRegister,
}: AuthPageProps) {
  const [loginForm, setLoginForm] = useState(emptyLoginForm)
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm)

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onLogin(loginForm)
  }

  async function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onRegister(registerForm)
  }

  return (
    <div className="page-shell">
      <section className="auth-card">
        <p className="eyebrow">CMPT 372 project</p>
        <h1 className="brand">CrowdSurf</h1>
        

        <div className="auth-toggle" role="tablist" aria-label="Authentication forms">
          <button
            type="button"
            className={`button ${mode === 'login' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => onModeChange('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`button ${mode === 'register' ? 'button-primary' : 'button-secondary'}`}
            onClick={() => onModeChange('register')}
          >
            Register
          </button>
        </div>

        {error && <p className="form-message form-message-error">{error}</p>}

        {mode === 'login' ? (
          <form className="form-grid" onSubmit={handleLoginSubmit}>
            <label className="field">
              <span>Email or username</span>
              <input
                type="text"
                value={loginForm.identifier}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, identifier: event.target.value }))
                }
                placeholder="johndoe123"
                autoComplete="username"
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="password123"
                autoComplete="current-password"
                required
              />
            </label>

            <button type="submit" className="button button-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form className="form-grid" onSubmit={handleRegisterSubmit}>
            <div className="field-row">
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  value={registerForm.name}
                  onChange={(event) =>
                    setRegisterForm((current) => ({ ...current, name: event.target.value }))
                  }
                  placeholder="Jane Doe"
                  autoComplete="name"
                  required
                />
              </label>

              <label className="field">
                <span>Account type</span>
                <select
                  value={registerForm.accountType}
                  onChange={(event) =>
                    setRegisterForm((current) => ({
                      ...current,
                      accountType: event.target.value as RegisterFormValues['accountType'],
                    }))
                  }
                >
                  <option value="person">Person</option>
                  <option value="organization">Organization</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Username</span>
              <input
                type="text"
                value={registerForm.username}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, username: event.target.value }))
                }
                placeholder="janedoe"
                autoComplete="username"
                required
              />
            </label>

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="jane@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <button type="submit" className="button button-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        )}

        <div className="seed-note">
          <strong>Seed login:</strong> <span>`johndoe123 / password123`</span> if the database has been seeded.
        </div>
      </section>
    </div>
  )
}

export default AuthPage
