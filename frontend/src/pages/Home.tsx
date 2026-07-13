import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Uploader from '../components/Uploader'

interface User {
  id: string
  username: string
  email: string
  firstName: string | null
  lastName: string | null
  displayName: string | null
  isVerifiedOrganization: boolean
  createdAt: string
}

interface Event {
  id: string
  title: string
  description: string | null
  startTime: string
  endTime: string
  privacyLevel: string
}

function Home() {
  const [users, setUsers] = useState<User[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/users`)
      .then((res) => res.json())
      .then(setUsers)
      .catch((err) => setError(String(err)))

    fetch(`${import.meta.env.VITE_API_URL}/api/events`)
      .then((res) => res.json())
      .then(setEvents)
      .catch((err) => setError(String(err)))
  }, [])

  return (
    <div>
      <h1>Users</h1>
      {error && <p>Error: {error}</p>}
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.displayName ?? `${user.firstName} ${user.lastName}`} (@{user.username})
          </li>
        ))}
      </ul>
      <Uploader />

      <h1>Events</h1>
      <ul>
        {events.map((event) => (
          <li key={event.id}>
            <Link to={`/events/${event.id}`}>
              {event.title} ({event.privacyLevel}) - {new Date(event.startTime).toLocaleDateString()}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Home
