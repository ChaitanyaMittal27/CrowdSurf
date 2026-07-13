import { Route, Routes } from 'react-router'
import Home from './pages/Home'
import EventPage from './pages/EventPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events/:eventId" element={<EventPage />} />
    </Routes>
  )
}

export default App
