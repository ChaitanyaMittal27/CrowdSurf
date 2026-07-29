import { Link } from "react-router";

function Landing() {
  return (
    <div className="page-shell landing-shell">
      <section className="landing-card">
        <p className="eyebrow">CMPT 372 project</p>
        <h1 className="brand">Group 15: CrowdSurf</h1>

        <div className="landing-actions">
          <Link to="/login-ticket" className="button button-primary">
            Enter with Ticket
          </Link>
          <Link to="/login" className="button button-primary">
            Login
          </Link>
          <Link to="/login?mode=register" className="button button-secondary">
            Register
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Landing;
