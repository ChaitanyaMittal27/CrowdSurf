import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { requestJson, apiUrl } from "../lib/api";
import { useAuth } from "../context/AuthContext";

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
  const { session } = useAuth();
  const navigate = useNavigate();

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<FileList>();
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!files || files.length < 1) return;
    const data = new FormData();

    Array.from(files).forEach((file) => {
      data.append("photos", file);
    });

    try {
      const query = activeTicketId
        ? `?ticketId=${encodeURIComponent(activeTicketId)}`
        : "";
      setLoading(true);
      const newPhotos = await requestJson<Photo[]>(
        `/api/photos/${eventId}${query}`,
        {
          method: "POST",
          body: data,
        },
      );
      setPhotos([...photos, ...newPhotos]);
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
      <ul
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "1rem",
          listStyle: "none",
          padding: 0,
        }}
      >
        {photos.map((photo) => {
          const count = likes.filter((l) => l.photoId === photo.id).length;
          const liked =
            !!activeTicketId &&
            likes.some(
              (l) => l.photoId === photo.id && l.ticketId === activeTicketId,
            );
          return (
            <li
              key={photo.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                border: "1px solid #b7bcc4",
                borderRadius: "0.5rem",
                padding: "0.5rem",
                gap: "0.5rem",
              }}
            >
              <img
                className="small-photo"
                src={apiUrl(`/api/photos/${photo.id}`)}
                alt=""
                style={{ cursor: "pointer" }}
                onClick={() =>
                  void navigate(`/events/${eventId}/photos/${photo.id}`)
                }
              />
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <span>{count}</span>
                {activeTicketId && (
                  <button
                    type="button"
                    className={`button ${liked ? "button-primary" : "button-secondary"}`}
                    onClick={() => void handleToggleLike(photo.id)}
                  >
                    {liked ? "Unlike" : "Like"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Uploader;
