import { Link } from "react-router";

const steps = [
  {
    title: "Create an event",
    description: "Set a title, time, and privacy level in under a minute.",
  },
  {
    title: "Share access",
    description: "Invite people with a ticket or a simple invite code.",
  },
  {
    title: "Collect photos",
    description:
      "Everyone with access uploads during the event, all in one shared gallery.",
  },
];

function Landing() {
  return (
    <>
      <section className="landing-hero">
        <div className="page-shell">
          <div className="landing-card">
            <h1 className="brand">Every photo from your event, in one place</h1>
            <p className="subtitle">
              Create an event, share access with a ticket or invite code, and let
              everyone&apos;s photos land in one place — automatically.
            </p>

            <div className="landing-actions">
              <Link to="/login-ticket" className="button button-primary">
                Enter Event &rarr;
              </Link>
            </div>

            <p className="landing-secondary-cta">
              Hosting an event? <Link to="/login?mode=register">Create one free</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="landing-steps">
        <div className="landing-steps-inner">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>Three steps to a full gallery</h2>

          <ol className="landing-steps-list">
            {steps.map((step, index) => (
              <li key={step.title} className="panel landing-step">
                <span className="landing-step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p className="muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

export default Landing;
