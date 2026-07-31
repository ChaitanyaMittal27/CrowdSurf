import { useEffect, useState, type SyntheticEvent } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { requestJson } from "../lib/api";

interface Ticket {
  id: string;
  eventId: string;
  userId: string | null;
  createdAt: string;
}

function UserTicketsPage() {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [eventTitles, setEventTitles] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  const [ticketInput, setTicketInput] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!userId) return;

    requestJson<Ticket[]>(`/api/tickets?userId=${encodeURIComponent(userId)}`)
      .then(async (data) => {
        setTickets(data);
        const uniqueIds = [...new Set(data.map((t) => t.eventId))];
        const entries = await Promise.all(
          uniqueIds.map((id) =>
            requestJson<{ id: string; title: string }>(
              `/api/events/${encodeURIComponent(id)}`,
            )
              .then((e) => [e.id, e.title] as const)
              .catch(() => [id, id] as const),
          ),
        );
        setEventTitles(Object.fromEntries(entries));
      })
      .catch((err) =>
        setLoadError(
          err instanceof Error ? err.message : "Unable to load tickets.",
        ),
      );
  }, [userId]);

  async function handleAddTicket(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedId = ticketInput.trim();
    if (!trimmedId || !userId) return;

    setIsAdding(true);
    setAddError(null);

    try {
      // Validation
      const ticket = await requestJson<Ticket>(
        `/api/tickets/${encodeURIComponent(trimmedId)}`,
      );
      if (ticket.userId !== null) {
        setAddError("This ticket is already assigned to another account.");
        return;
      }

      // Assign ticket to current user
      const updated = await requestJson<Ticket>(
        `/api/tickets/${encodeURIComponent(trimmedId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ userId }),
        },
      );

      setTickets((prev) => [...prev, updated]);
      setTicketInput("");
      if (!eventTitles[updated.eventId]) {
        requestJson<{ id: string; title: string }>(
          `/api/events/${encodeURIComponent(updated.eventId)}`,
        )
          .then((e) => setEventTitles((prev) => ({ ...prev, [e.id]: e.title })))
          .catch(() => {});
      }
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Unable to add ticket.");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="page-shell">
      <section className="auth-card">
        <Link to="/dashboard" className="back-link">
          &larr; Back to dashboard
        </Link>
        <h1 className="brand">My Tickets</h1>

        {loadError && (
          <p className="form-message form-message-error">{loadError}</p>
        )}

        <form
          className="form-grid"
          onSubmit={(e) => void handleAddTicket(e)}
          style={{ marginBottom: "1.5rem" }}
        >
          <label className="field">
            <span>Ticket ID</span>
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Enter a ticket ID to claim"
              required
            />
          </label>

          {addError && (
            <p className="form-message form-message-error">{addError}</p>
          )}

          <button
            type="submit"
            className="button button-primary"
            disabled={isAdding || !ticketInput.trim()}
          >
            {isAdding ? "Verifying..." : "Claim ticket"}
          </button>
        </form>

        <h2 style={{ marginBottom: "0.75rem" }}>Your tickets</h2>

        {tickets.length === 0 ? (
          <p className="muted">You have no tickets yet.</p>
        ) : (
          <ul className="dashboard-list">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <Link to={`/events/${ticket.eventId}`} style={{ flex: 1 }}>
                  <strong>{ticket.id}</strong>
                  <span className="muted">
                    {eventTitles[ticket.eventId] ?? ticket.eventId}
                  </span>
                  <span className="muted">
                    {new Date(ticket.createdAt).toLocaleString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default UserTicketsPage;
