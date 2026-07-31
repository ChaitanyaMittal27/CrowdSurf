import { Navigate, Route, Routes } from "react-router";
import AuthPage from "./components/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";
import RootLayout from "./components/RootLayout";
import { useAuth } from "./context/AuthContext";
import AddEventPage from "./pages/AddEventPage";
import Dashboard from "./pages/Dashboard";
import EditEventPage from "./pages/EditEventPage";
import EventPage from "./pages/EventPage";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import PhotoLocationMapPage from "./pages/PhotoLocationMapPage";
import PhotoPage from "./pages/PhotoPage";
import TicketLoginPage from "./pages/TicketLoginPage";
import { SocketContextProvider } from "./context/SocketContext";
import UserTicketsPage from "./pages/UserTicketsPage";

function App() {
  const { session } = useAuth();

  return (
    <SocketContextProvider>
      <Routes>
        <Route element={<RootLayout />}>
          <Route
            path="/"
            element={
              session ? <Navigate to="/dashboard" replace /> : <Landing />
            }
          />
          <Route
            path="/login"
            element={
              session ? <Navigate to="/dashboard" replace /> : <AuthPage />
            }
          />
          <Route path="/login-ticket" element={<TicketLoginPage />} />
          <Route path="/events/:eventId" element={<EventPage />} />
          <Route
            path="/events/:eventId/photo-map"
            element={<PhotoLocationMapPage />}
          />
          <Route
            path="/events/:eventId/photos/:photoId"
            element={<PhotoPage />}
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events/new" element={<AddEventPage />} />
            <Route path="/events/:eventId/edit" element={<EditEventPage />} />
            <Route path="/tickets" element={<UserTicketsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </SocketContextProvider>
  );
}

export default App;
