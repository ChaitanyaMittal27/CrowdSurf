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
    <div>
      <Link to="/">&larr; Back</Link>
      {error && <p>Error: {error}</p>}
      {event && (
        <>
          <h1>{event.title}</h1>
          <p>{event.description}</p>
          <p>
            {new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleString()}
          </p>
          <p>Privacy: {event.privacyLevel}</p>
          <Uploader eventId={event.id} />
        </>
      )}
    </div>
  )
}

export default EventPage
