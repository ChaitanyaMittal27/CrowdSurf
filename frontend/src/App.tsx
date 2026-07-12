import { useEffect, useState } from 'react'
import Uploader from './components/Uploader'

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

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/users`)
      .then((res) => res.json())
      .then(setUsers)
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
    </div>
  )
}

export default App
