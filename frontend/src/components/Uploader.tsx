import { useEffect, useState } from "react";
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
  const PLACEHOLDER_TICKET_NUM: number = Math.round(Math.random() * 1000);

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
      setLoading(true);
      const newPhotos = await requestJson<Photo[]>(
        `/api/photos/${eventId}?ticketNum=${PLACEHOLDER_TICKET_NUM}`,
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
