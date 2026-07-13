import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Uploader from '../components/Uploader'

interface Event {
  id: string
  title: string
  description: string | null
  startTime: string
  endTime: string
  privacyLevel: string
}

function EventPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState<Event | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/events/${eventId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Event not found (${res.status})`)
        return res.json()
      })
      .then(setEvent)
      .catch((err) => setError(String(err)))
  }, [eventId])

  return (
    <div className="page-shell">
      <Link to="/dashboard" className="back-link">&larr; Back</Link>
      {error && <p className="form-message form-message-error">Error: {error}</p>}
      {event && (
        <article className="panel event-detail">
          <h1 className="page-title">{event.title}</h1>
          {event.description && <p className="subtitle">{event.description}</p>}
          <p className="muted">
            {new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleString()}
          </p>
          <p className="muted">Privacy: {event.privacyLevel}</p>
          <Uploader eventId={event.id} />
        </article>
      )}
    </div>
  )
}

export default EventPage
