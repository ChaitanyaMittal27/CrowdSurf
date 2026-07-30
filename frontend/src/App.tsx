import { Navigate, Route, Routes } from 'react-router'
import AuthPage from './components/AuthPage'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import AddEventPage from './pages/AddEventPage'
import Dashboard from './pages/Dashboard'
import EditEventPage from './pages/EditEventPage'
import EventPage from './pages/EventPage'
import Landing from './pages/Landing'
import TicketLoginPage from './pages/TicketLoginPage'
import UserTicketsPage from './pages/UserTicketsPage'

function App() {
  const { session } = useAuth()

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/dashboard" replace /> : <Landing />} />
      <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
      <Route path="/login-ticket" element={<TicketLoginPage />} />
      <Route path="/events/:eventId" element={<EventPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/events/new" element={<AddEventPage />} />
        <Route path="/events/:eventId/edit" element={<EditEventPage />} />
        <Route path="/tickets" element={<UserTicketsPage />} />
      </Route>
    </Routes>
  )
}

export default App
