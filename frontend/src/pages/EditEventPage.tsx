import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { requestJson } from "../lib/api";

interface EditEventFormValues {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
}

interface Ticket {
  id: string;
  userId: string | null;
  createdAt: string;
}

function toDateTimeLocal(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EditEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const returnPath = session?.user.role === "ADMIN" ? "/admin" : "/dashboard";

  const [form, setForm] = useState<EditEventFormValues | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [isAddingTicket, setIsAddingTicket] = useState(false);

  async function loadTickets() {
    try {
      const data = await requestJson<Ticket[]>(
        `/api/tickets?eventId=${eventId}`,
      );
      setTickets(data);
    } catch {}
  }

  async function handleAddTicket() {
    setIsAddingTicket(true);
    setTicketError(null);
    try {
      await requestJson("/api/tickets", {
        method: "POST",
        body: JSON.stringify({ eventId }),
      });
      await loadTickets();
    } catch (err) {
      setTicketError(
        err instanceof Error ? err.message : "Unable to add ticket.",
      );
    } finally {
      setIsAddingTicket(false);
    }
  }

  async function handleDeleteTicket(ticketId: string) {
    try {
      await requestJson(`/api/tickets/${ticketId}`, { method: "DELETE" });
      setTickets((t) => t.filter((ticket) => ticket.id !== ticketId));
    } catch (err) {
      setTicketError(
        err instanceof Error ? err.message : "Unable to delete ticket.",
      );
    }
  }

  async function handleDelete() {
    if (
      !confirm(
        "Are you sure you want to delete this event? This cannot be undone.",
      )
    )
      return;
    setIsDeleting(true);
    try {
      await requestJson(`/api/events/${eventId}`, { method: "DELETE" });
      navigate(returnPath);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Unable to delete event.",
      );
      setIsDeleting(false);
    }
  }

  useEffect(() => {
    requestJson<{
      title: string;
      description: string | null;
      startTime: string;
      endTime: string;
    }>(`/api/events/${eventId}`)
      .then((event) =>
        setForm({
          title: event.title,
          description: event.description ?? "",
          startTime: toDateTimeLocal(event.startTime),
          endTime: toDateTimeLocal(event.endTime),
        }),
      )
      .catch((err) =>
        setLoadError(
          err instanceof Error ? err.message : "Unable to load event.",
        ),
      );

    requestJson<Ticket[]>(`/api/tickets?eventId=${eventId}`)
      .then(setTickets)
      .catch(() => {});
  }, [eventId]);

  async function handleSubmit() {
    if (!form) return;

    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setSubmitError("End time must be after start time.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await requestJson(`/api/events/${eventId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: form.title,
          description: form.description || undefined,
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });
      navigate(returnPath);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Unable to update event.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-shell">
      <section className="auth-card">
        <Link to={returnPath} className="back-link">
          &larr; Back to dashboard
        </Link>
        <h1 className="brand">Edit Event</h1>

        {loadError && (
          <p className="form-message form-message-error">{loadError}</p>
        )}
        {submitError && (
          <p className="form-message form-message-error">{submitError}</p>
        )}

        {form && (
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
          >
            <label className="field">
              <span>Title</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => f && { ...f, title: e.target.value })
                }
                placeholder="Event's title"
                required
              />
            </label>

            <label className="field">
              <span>Description</span>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => f && { ...f, description: e.target.value })
                }
                placeholder="Tell people what this event is about"
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>Start time</span>
                <input
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm((f) => f && { ...f, startTime: e.target.value })
                  }
                  required
                />
              </label>

              <label className="field">
                <span>End time</span>
                <input
                  type="datetime-local"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm((f) => f && { ...f, endTime: e.target.value })
                  }
                  required
                />
              </label>
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="submit"
                className="button button-primary"
                disabled={isSubmitting || isDeleting}
                style={{ flex: 1 }}
              >
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>

              <button
                type="button"
                className="button button-secondary"
                style={{
                  flex: 1,
                  backgroundColor: "crimson",
                  borderColor: "crimson",
                  color: "white",
                }}
                onClick={() => void handleDelete()}
                disabled={isDeleting || isSubmitting}
              >
                {isDeleting ? "Deleting..." : "Delete event"}
              </button>
            </div>
          </form>
        )}

        <div style={{ marginTop: "1.5rem" }}>
          <h2 style={{ marginBottom: "0.75rem" }}>Tickets</h2>

          {ticketError && (
            <p className="form-message form-message-error">{ticketError}</p>
          )}

          {tickets.length === 0 ? (
            <p className="muted">No tickets yet.</p>
          ) : (
            <ul className="dashboard-list" style={{ marginBottom: "1rem" }}>
              {tickets.map((ticket) => (
                <li
                  key={ticket.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span style={{ flex: 1 }}>
                    <strong>{ticket.id}</strong>
                    <span className="muted">
                      {" "}
                      · {new Date(ticket.createdAt).toLocaleString()}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="button button-secondary"
                    style={{
                      backgroundColor: "crimson",
                      borderColor: "crimson",
                      color: "white",
                    }}
                    onClick={() => void handleDeleteTicket(ticket.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div style={{ alignItems: "flex-end" }}>
            <button
              type="button"
              className="button button-primary"
              onClick={() => void handleAddTicket()}
              disabled={isAddingTicket}
            >
              {isAddingTicket ? "Adding..." : "Add ticket"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default EditEventPage;
