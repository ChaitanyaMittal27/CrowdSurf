import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { requestJson, apiUrl } from "../lib/api";
import styled from "styled-components";
import { ConnectionManager } from "./Socket/ConnectionManager";
import ConnectionState from "./Socket/ConnectionState";
import { useSocket } from "../context/SocketContext";
import { LikeablePhoto } from "./LikeablePhoto";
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

interface EventPhotoGridProps {
  eventId: string;
}

export default function EventPhotoGrid({ eventId }: EventPhotoGridProps) {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { isConnected, fooEvents } = useSocket();
  const [likes, setLikes] = useState<Like[]>([]);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const { session } = useAuth();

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

  return (
    <div>
      {error && <p>Error: {error}</p>}
      <ConnectionManager />
      <ConnectionState isConnected={isConnected} />
      <Grid className="image-grid">
        {photos.map((photo) => {
          const count = likes.filter((l) => l.photoId === photo.id).length;
          const liked =
            !!activeTicketId &&
            likes.some(
              (l) => l.photoId === photo.id && l.ticketId === activeTicketId,
            );

          return (
            <LikeablePhoto
              key={photo.id}
              photoID={photo.id}
              handleToggleLike={handleToggleLike}
              userHasLiked={liked}
              likeCount={count}
              activeTicketId={!!activeTicketId}
              onPhotoClick={(id) =>
                void navigate(`/events/${eventId}/photos/${id}`)
              }
            />
          );
        })}
      </Grid>
    </div>
  );
}

const Grid = styled.div`
  display: flex;
  flex-wrap: wrap;
  padding: 16px;
  max-width: 60rem;
`;
