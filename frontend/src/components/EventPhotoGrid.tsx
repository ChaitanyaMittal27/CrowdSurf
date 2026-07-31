import { useEffect, useState } from "react";
import { requestJson, apiUrl } from "../lib/api";
import styled from "styled-components";
import { ConnectionManager } from "./Socket/ConnectionManager";
import ConnectionState from "./Socket/ConnectionState";
import { useSocket } from "../context/SocketContext";

interface Photo {
  id: string;
  url: string;
  eventId: string;
  ticketNum?: string;
}

interface EventPhotoGridProps {
  eventId: string;
}

export default function EventPhotoGrid({ eventId }: EventPhotoGridProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { isConnected, fooEvents } = useSocket();

  useEffect(() => {
    requestJson<Photo[]>(`/api/photos?eventId=${eventId}`)
      .then(setPhotos)
      .catch((err) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, [eventId]);

  return (
    <div>
      {error && <p>Error: {error}</p>}
      <ConnectionManager />
      <ConnectionState isConnected={isConnected} />
      <Grid className="image-grid">
        {photos.map((photo) => (
          <Photo
            key={photo.id}
            className="small-photo"
            src={apiUrl(`/api/photos/${photo.id}`)}
            alt=""
          />
        ))}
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

const Photo = styled.img`
  cursor: pointer;
  transition: 300ms;
  border-radius: 5px;
  min-width: 10rem;
  max-width: 20rem;
  height: 15rem;
  object-fit: cover;

  &:hover {
    opacity: 85%;
    transition: 50ms;
    transform: scale(98%);
  }

  &:active {
    transform: scale(95%);
  }
`;
