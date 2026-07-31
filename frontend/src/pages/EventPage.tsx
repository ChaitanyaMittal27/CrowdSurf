import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { requestJson } from "../lib/api";
import Uploader from "../components/Uploader";
import EventPhotoGrid from "../components/EventPhotoGrid";

interface Event {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  privacyLevel: string;
}

function EventPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    requestJson<Event>(`/api/events/${eventId}`)
      .then(setEvent)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [eventId]);

  return (
    <div className="page-shell">
      <Link to="/dashboard" className="back-link">
        &larr; Back
      </Link>
      {error && (
        <p className="form-message form-message-error">Error: {error}</p>
      )}
      {event && (
        <article className="panel event-detail">
          <h1 className="page-title">{event.title}</h1>
          {event.description && <p className="subtitle">{event.description}</p>}
          <p className="muted">
            {new Date(event.startTime).toLocaleString()} -{" "}
            {new Date(event.endTime).toLocaleString()}
          </p>
          <p className="muted">Privacy: {event.privacyLevel}</p>
          <Uploader eventId={event.id} />
          <EventPhotoGrid eventId={event.id} />
        </article>
      )}
    </div>
  );
}

export default EventPage;
