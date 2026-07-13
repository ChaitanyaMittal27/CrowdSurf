import { Navigate, Route, Routes } from 'react-router'
import AuthPage from './components/AuthPage'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import EventPage from './pages/EventPage'
import Landing from './pages/Landing'

function App() {
  const { session } = useAuth()

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <AuthPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/events/:eventId" element={<EventPage />} />
      </Route>
    </Routes>
  )
}

export default App
