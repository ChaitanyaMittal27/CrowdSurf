import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { session, logout } = useAuth()

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo" aria-hidden="true" />
          CrowdSurf
        </Link>

        {session?.user ? (
          <div className="navbar-links">
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
            {session.user.role === 'ADMIN' && (
              <Link to="/admin" className="nav-link">
                Admin
              </Link>
            )}
            <button type="button" className="button-logout" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <div className="navbar-links">
            {/* <Link to="/login-ticket" className="button button-ghost">
              Enter with Ticket
            </Link> */}
            <Link to="/login" className="button button-primary">
              Login
            </Link>
            <Link to="/login?mode=register" className="button button-secondary">
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
