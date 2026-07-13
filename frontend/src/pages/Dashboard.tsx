import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { requestJson } from '../lib/api'
import type { EventSummary } from '../types/home'

function formatDateRange(event: EventSummary) {
  const start = new Date(event.startTime)
  const end = new Date(event.endTime)

  return `${start.toLocaleDateString()} to ${end.toLocaleDateString()}`
}

function Dashboard() {
  const { session, logout } = useAuth()
  const [events, setEvents] = useState<EventSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false

    async function loadEvents() {
      setIsLoading(true)
      setError(null)

      try {
        const nextEvents = await requestJson<EventSummary[]>('/api/events')

        if (isCancelled) {
          return
        }

        setEvents(nextEvents)
      } catch (err) {
        if (isCancelled) {
          return
        }

        setError(err instanceof Error ? err.message : 'Unable to load the dashboard.')
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadEvents()

    return () => {
      isCancelled = true
    }
  }, [])

  if (!session) {
    return null
  }

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="page-title">Welcome back, {session.user.name}</h1>
          <p className="subtitle">
            Signed in as @{session.user.username} with {session.user.email}
          </p>
        </div>

        <button type="button" className="button button-secondary" onClick={logout}>
          Logout
        </button>
      </header>

      <div className="stack">
        <article className="panel summary-card">
          <h2>Account</h2>
          <p>{session.user.isVerifiedOrganization ? 'Verified organization' : 'Standard user'}</p>
        </article>

        {error && <p className="form-message form-message-error">{error}</p>}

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
                  <Link to={`/events/${event.id}`}>
                    <strong>{event.title}</strong>
                    <span>{event.description ?? 'No description provided.'}</span>
                    <span>{formatDateRange(event)}</span>
                    <span>Privacy: {event.privacyLevel}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </div>
  )
}

export default Dashboard
