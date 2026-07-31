import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { apiUrl, requestJson } from "../lib/api";
import { useAuth } from "../context/AuthContext";

interface GuessResult {
  userGuess: { coordX: number; coordY: number } | null;
  average: { coordAvgX: number; coordAvgY: number } | null;
}

function PhotoPage() {
  const { eventId, photoId } = useParams<{
    eventId: string;
    photoId: string;
  }>();
  const { session } = useAuth();
  const squareRef = useRef<HTMLDivElement>(null);

  const [ticketId, setTicketId] = useState<string | null>(null);
  const [guessResult, setGuessResult] = useState<GuessResult>({
    userGuess: null,
    average: null,
  });
  const [pendingGuess, setPendingGuess] = useState<{
    coordX: number;
    coordY: number;
  } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(`crowdsurf-ticket-${eventId}`);
    if (stored) {
      setTicketId(stored);
      return;
    }
    if (session?.user.id && eventId) {
      requestJson<{ id: string; eventId: string }[]>(
        `/api/tickets?userId=${encodeURIComponent(session.user.id)}`,
      )
        .then((tickets) => {
          const match = tickets.find((t) => t.eventId === eventId);
          if (match) setTicketId(match.id);
        })
        .catch(() => {});
    }
  }, [eventId, session]);

  useEffect(() => {
    if (!photoId) return;
    const params = new URLSearchParams({ photoId });
    if (ticketId) params.set("ticketId", ticketId);
    requestJson<GuessResult>(`/api/guesses?${params.toString()}`)
      .then((data) => {
        setGuessResult(data);
        if (data.userGuess) setSubmitted(true);
      })
      .catch(() => {});
  }, [photoId, ticketId]);

  function handleSquareClick(e: React.MouseEvent<HTMLDivElement>) {
    if (submitted || !ticketId) return;
    const rect = squareRef.current!.getBoundingClientRect();
    const coordX = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / rect.width),
    );
    const coordY = Math.min(
      1,
      Math.max(0, (e.clientY - rect.top) / rect.height),
    );
    setPendingGuess({ coordX, coordY });
  }

  async function handleSubmit() {
    if (!pendingGuess || !ticketId || !photoId) return;
    try {
      const result = await requestJson<GuessResult>("/api/guesses", {
        method: "POST",
        body: JSON.stringify({ photoId, ticketId, ...pendingGuess }),
      });
      setGuessResult(result);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit guess");
    }
  }

  const displayGuess = submitted ? guessResult.userGuess : pendingGuess;

  return (
    <div className="page-shell">
      <Link to={`/events/${eventId}`} className="back-link">
        &larr; Back to Event
      </Link>
      {error && <p className="form-message form-message-error">{error}</p>}

      <div
        className="panel"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
        }}
      >
        {photoId && (
          <img
            src={apiUrl(`/api/photos/${photoId}`)}
            alt=""
            style={{
              maxWidth: "400px",
              maxHeight: "400px",
              objectFit: "contain",
              borderRadius: "0.5rem",
            }}
          />
        )}

        <div
          style={{
            width: "100%",
            maxWidth: "400px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <h2>Where was this photo taken?</h2>
          <p className="muted" style={{ marginBottom: "0.75rem" }}>
            {submitted
              ? "Your guess is shown in red. The estimated location is blue."
              : ticketId
                ? "Click on the square to place your guess."
                : "You need a ticket to submit a guess."}
          </p>

          <p
            style={{
              textAlign: "center",
              fontWeight: 600,
              letterSpacing: "0.1em",
              marginBottom: "0.5rem",
            }}
          >
            STAGE
          </p>

          <div
            ref={squareRef}
            onClick={handleSquareClick}
            style={{
              position: "relative",
              width: "300px",
              height: "300px",
              border: "2px solid #b7bcc4",
              borderRadius: "0.5rem",
              background: "#f1f3f5",
              cursor: submitted || !ticketId ? "default" : "crosshair",
              userSelect: "none",
            }}
          >
            {displayGuess && (
              <div
                style={{
                  position: "absolute",
                  left: `${displayGuess.coordX * 100}%`,
                  top: `${displayGuess.coordY * 100}%`,
                  transform: "translate(-50%, -50%)",
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: "red",
                  border: "2px solid white",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
                  zIndex: 2,
                }}
              />
            )}
            {submitted && guessResult.average && (
              <div
                style={{
                  position: "absolute",
                  left: `${guessResult.average.coordAvgX * 100}%`,
                  top: `${guessResult.average.coordAvgY * 100}%`,
                  transform: "translate(-50%, -50%)",
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  background: "#2563eb",
                  border: "2px solid white",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
                  zIndex: 1,
                }}
              />
            )}
          </div>

          {!submitted && ticketId && (
            <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="button button-primary"
                disabled={!pendingGuess}
                onClick={() => void handleSubmit()}
              >
                Submit Guess
              </button>
              {pendingGuess && (
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setPendingGuess(null)}
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PhotoPage;
