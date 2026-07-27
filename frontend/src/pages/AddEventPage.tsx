import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { requestJson } from "../lib/api";

interface AddEventFormValues {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
}

const emptyAddEventForm: AddEventFormValues = {
  title: "",
  description: "",
  startTime: "",
  endTime: "",
};

function AddEventPage() {
  const { session } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyAddEventForm);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (new Date(form.endTime) <= new Date(form.startTime)) {
      setError("End time must be after start time.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await requestJson("/api/events", {
        method: "POST",
        body: JSON.stringify({
          creatorId: session?.user.id,
          title: form.title,
          description: form.description || undefined,
          startTime: form.startTime,
          endTime: form.endTime,
          privacyLevel: "public",
        }),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create event.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-shell">
      <section className="auth-card">
        <Link to="/dashboard" className="back-link">
          &larr; Back to dashboard
        </Link>
        <h1 className="brand">New Event</h1>

        {error && <p className="form-message form-message-error">{error}</p>}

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
                setForm((f) => ({ ...f, title: e.target.value }))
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
                setForm((f) => ({ ...f, description: e.target.value }))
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
                  setForm((f) => ({ ...f, startTime: e.target.value }))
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
                  setForm((f) => ({ ...f, endTime: e.target.value }))
                }
                required
              />
            </label>
          </div>

          <button
            type="submit"
            className="button button-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating event..." : "Create event"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AddEventPage;
