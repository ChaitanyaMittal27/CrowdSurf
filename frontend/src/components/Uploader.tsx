import { useState } from "react";
import { useNavigate } from "react-router";
import { requestJson } from "../lib/api";

interface Photo {
  id: string;
  url: string;
  eventId: string;
  ticketNum?: string;
}

interface UploaderProps {
  eventId: string;
}

function Uploader({ eventId }: UploaderProps) {
  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<FileList>();
  const [loading, setLoading] = useState(false);

  function getActiveTicketId() {
    return sessionStorage.getItem(`crowdsurf-ticket-${eventId}`);
  }

  async function handleSubmit() {
    if (!files || files.length < 1) return;
    const data = new FormData();

    Array.from(files).forEach((file) => {
      data.append("photos", file);
    });

    const activeTicketId = getActiveTicketId();
    const query = activeTicketId
      ? `?ticketId=${encodeURIComponent(activeTicketId)}`
      : "";

    try {
      setLoading(true);
      await requestJson<Photo[]>(`/api/photos/${eventId}${query}`, {
        method: "POST",
        body: data,
      });
      setFiles(undefined);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div>
      <h1>Photos</h1>
      {error && <p>Error: {error}</p>}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => void navigate(`/events/${eventId}/photo-map`)}
        >
          View Photo Location Map
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <input
          type="file"
          multiple
          onChange={(e) => e.target.files && setFiles(e.target.files)}
          className="button button-secondary"
        />
        <button
          type="submit"
          disabled={loading}
          className="button button-primary"
        >
          Upload Photos
        </button>
      </form>
    </div>
  );
}

export default Uploader;
