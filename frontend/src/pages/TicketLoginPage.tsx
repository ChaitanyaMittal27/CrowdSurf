import { useState } from "react";
import { useNavigate } from "react-router";
import { requestJson } from "../lib/api";

function TicketLoginPage() {
  const navigate = useNavigate();
  const [ticketId, setTicketId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setIsSubmitting(true);
    setError(null);

    try {
      const ticket = await requestJson<{ id: string; eventId: string }>(
        `/api/tickets/${ticketId.trim()}`,
      );
      sessionStorage.setItem(`crowdsurf-ticket-${ticket.eventId}`, ticket.id);
      navigate(`/events/${ticket.eventId}`);
    } catch {
      setError("Ticket not found. Please check your ticket ID and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-shell">
      <section className="auth-card">
        <p className="eyebrow">CMPT 372 project</p>
        <h1 className="brand">CrowdSurf</h1>

        <p className="subtitle">Enter your ticket ID to access your event.</p>

        {error && <p className="form-message form-message-error">{error}</p>}

        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
        >
          <label className="field">
            <span>Ticket ID</span>
            <input
              type="text"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              required
            />
          </label>

          <button
            type="submit"
            className="button button-primary"
            disabled={isSubmitting || ticketId.trim() === ""}
          >
            {isSubmitting ? "Looking up..." : "Go to event"}
          </button>
        </form>

        <div className="seed-note">
          <a href="/" className="back-link">
            &larr; Back to login
          </a>
        </div>
      </section>
    </div>
  );
}

export default TicketLoginPage;
