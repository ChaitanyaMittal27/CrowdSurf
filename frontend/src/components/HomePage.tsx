import { useEffect, useState } from 'react'
import { requestJson } from '../lib/api'
import type { AuthResponse } from '../types/auth'
import type { EventSummary, UserSummary } from '../types/home'

type HomePageProps = {
  session: AuthResponse
  onLogout: () => void
}

function formatUserName(user: UserSummary) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  return user.displayName || fullName || user.username
}

function formatDateRange(event: EventSummary) {
  const start = new Date(event.startTime)
  const end = new Date(event.endTime)

  return `${start.toLocaleDateString()} to ${end.toLocaleDateString()}`
}

function HomePage({ session, onLogout }: HomePageProps) {
  const [users, setUsers] = useState<UserSummary[]>([])
  const [events, setEvents] = useState<EventSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false

    async function loadDashboard() {
      setIsLoading(true)
      setError(null)

      try {
        const [nextUsers, nextEvents] = await Promise.all([
          requestJson<UserSummary[]>('/api/users'),
          requestJson<EventSummary[]>('/api/events'),
        ])

        if (isCancelled) {
          return
        }

        setUsers(nextUsers)
        setEvents(nextEvents)
      } catch (err) {
        if (isCancelled) {
          return
        }

        setError(err instanceof Error ? err.message : 'Unable to load the home page.')
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadDashboard()

    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Home page</p>
          <h1 className="page-title">Welcome back, {session.user.name}</h1>
          <p className="subtitle">
            Signed in as @{session.user.username} with {session.user.email}
          </p>
        </div>

        <button type="button" className="button button-secondary" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="summary-row">
        <article className="panel summary-card">
          <h2>Account</h2>
          <p>{session.user.isVerifiedOrganization ? 'Verified organization' : 'Standard user'}</p>
        </article>

        <article className="panel summary-card">
          <h2>Users</h2>
          <p>{isLoading ? 'Loading...' : `${users.length} account(s)`}</p>
        </article>

        <article className="panel summary-card">
          <h2>Events</h2>
          <p>{isLoading ? 'Loading...' : `${events.length} event(s)`}</p>
        </article>
      </section>

      {error && <p className="form-message form-message-error">{error}</p>}

      <section className="panel-grid">
        <article className="panel">
          <h2>Current users</h2>
          {isLoading ? (
            <p className="muted">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="muted">No users found yet.</p>
          ) : (
            <ul className="dashboard-list">
              {users.map((user) => (
                <li key={user.id}>
                  <strong>{formatUserName(user)}</strong>
                  <span>@{user.username}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="panel">
          <h2>Upcoming events</h2>
          {isLoading ? (
            <p className="muted">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="muted">No events have been created yet.</p>
          ) : (
            <ul className="dashboard-list">
              {events.map((event) => (
                <li key={event.id}>
                  <strong>{event.title}</strong>
                  <span>{event.description ?? 'No description provided.'}</span>
                  <span>{formatDateRange(event)}</span>
                  <span>Privacy: {event.privacyLevel}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  )
}

export default HomePage
