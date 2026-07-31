import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiUrl, requestJson } from "../lib/api";

interface PhotoWithAverage {
  id: string;
  url: string;
  eventId: string;
  averageGuessLocation: { coordAvgX: number; coordAvgY: number } | null;
}

function PhotoLocationMapPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<PhotoWithAverage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
    requestJson<PhotoWithAverage[]>(`/api/photos?eventId=${eventId}`)
      .then(setPhotos)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [eventId]);

  const photosWithGuesses = photos.filter(
    (p) => p.averageGuessLocation != null,
  );

  return (
    <div
      className="page-shell"
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <Link to={`/events/${eventId}`} className="back-link">
        &larr; Back to Event
      </Link>
      <h1 className="page-title">Photo Location Map</h1>
      {error && <p className="form-message form-message-error">{error}</p>}
      <p className="muted" style={{ textAlign: "center" }}>
        Each dot is the average guessed location for a photo. Click a dot to
        view that photo.
      </p>

      <p
        style={{
          textAlign: "center",
          fontWeight: 600,
          letterSpacing: "0.1em",
          margin: "1.5rem 0 0.5rem",
        }}
      >
        STAGE
      </p>

      <div
        style={{
          position: "relative",
          width: "500px",
          height: "500px",
          border: "2px solid #b7bcc4",
          borderRadius: "0.5rem",
          background: "#f1f3f5",
          margin: "0 auto 1.5rem",
        }}
      >
        {photosWithGuesses.length === 0 && (
          <p
            className="muted"
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
            }}
          >
            No guesses yet
          </p>
        )}
        {photosWithGuesses.map((photo) => (
          <div
            key={photo.id}
            onClick={() =>
              void navigate(`/events/${eventId}/photos/${photo.id}`)
            }
            onMouseEnter={() => setHovered(photo.id)}
            onMouseLeave={() => setHovered(null)}
            style={{
              position: "absolute",
              left: `${photo.averageGuessLocation!.coordAvgX * 100}%`,
              top: `${photo.averageGuessLocation!.coordAvgY * 100}%`,
              transform: "translate(-50%, -50%)",
              cursor: "pointer",
              zIndex: hovered === photo.id ? 10 : 1,
            }}
          >
            {hovered === photo.id ? (
              <img
                src={apiUrl(`/api/photos/${photo.id}`)}
                alt=""
                style={{
                  width: "80px",
                  height: "80px",
                  objectFit: "cover",
                  borderRadius: "0.4rem",
                  border: "2px solid #2563eb",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
                }}
              />
            ) : (
              <div
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  background: "#2563eb",
                  border: "2px solid white",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PhotoLocationMapPage;
