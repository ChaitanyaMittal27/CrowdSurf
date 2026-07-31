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

interface Like {
  photoId: string;
  ticketId: string;
}

interface UploaderProps {
  eventId: string;
}

function Uploader({ eventId }: UploaderProps) {
  const PLACEHOLDER_TICKET_NUM: number = Math.round(Math.random() * 1000);
  const { session } = useAuth();
  const navigate = useNavigate();

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<FileList>();

  const [likes, setLikes] = useState<Like[]>([]);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      requestJson<Photo[]>(`/api/photos?eventId=${eventId}`),
      requestJson<Like[]>(`/api/likes?eventId=${eventId}`),
    ])
      .then(([photoData, likeData]) => {
        setLikes(likeData);

        setPhotos(
          [...photoData].sort(
            (a, b) =>
              likeData.filter((l) => l.photoId === b.id).length -
              likeData.filter((l) => l.photoId === a.id).length,
          ),
        );
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [eventId]);

  useEffect(() => {
    const stored = sessionStorage.getItem(`crowdsurf-ticket-${eventId}`);
    if (stored) {
      setActiveTicketId(stored);
      return;
    }
    if (session?.user.id) {
      requestJson<{ id: string; eventId: string }[]>(
        `/api/tickets?userId=${encodeURIComponent(session.user.id)}`,
      )
        .then((tickets) => {
          const match = tickets.find((t) => t.eventId === eventId);
          if (match) setActiveTicketId(match.id);
        })
        .catch(() => {});
    }
  }, [eventId, session]);

  async function handleToggleLike(photoId: string) {
    if (!activeTicketId) return;
    const alreadyLiked = likes.some(
      (l) => l.photoId === photoId && l.ticketId === activeTicketId,
    );
    try {
      if (alreadyLiked) {
        await requestJson(
          `/api/likes/${encodeURIComponent(activeTicketId)}/${encodeURIComponent(photoId)}`,
          { method: "DELETE" },
        );
        setLikes((prev) =>
          prev.filter(
            (l) => !(l.photoId === photoId && l.ticketId === activeTicketId),
          ),
        );
      } else {
        const newLike = await requestJson<Like>("/api/likes", {
          method: "POST",
          body: JSON.stringify({ ticketId: activeTicketId, photoId }),
        });
        setLikes((prev) => [...prev, newLike]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update like.");
    }
  }

  async function handleSubmit() {
    if (!files || files.length < 1) return;
    const data = new FormData();

    Array.from(files).forEach((file) => {
      data.append("photos", file);
    });

    try {
      const newPhotos = await requestJson<Photo[]>(
        `/api/photos/${eventId}?ticketNum=${PLACEHOLDER_TICKET_NUM}`,
        {
          method: "POST",
          body: data,
        },
      );
      setPhotos([...photos, ...newPhotos]);
    } catch (err) {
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
        />
        <button type="submit">Upload Photos</button>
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
