import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'

function NotFound() {
  const { session } = useAuth()

  return (
    <div className="page-shell">
      <section className="auth-card">
        <p className="eyebrow">404</p>
        <h1 className="brand">Page not found</h1>
        <p className="subtitle">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>

        <div className="landing-actions">
          <Link to={session ? '/dashboard' : '/'} className="button button-primary">
            {session ? 'Back to dashboard' : 'Back to home'}
          </Link>
        </div>
      </section>
    </div>
  )
}

export default NotFound
