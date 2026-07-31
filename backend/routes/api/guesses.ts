import express, { type Request, type Response } from "express";
import { db } from "../../services/db.js";

const router = express.Router();

// GET /api/guesses?photoId=<id>&ticketId=<id>
router.get("/", async (req: Request, res: Response) => {
  const photoId = String(req.query.photoId || "");
  const ticketId = String(req.query.ticketId || "");

  if (!photoId) {
    res.status(400).json({ error: "photoId is required" });
    return;
  }

  const [userGuess, average] = await Promise.all([
    ticketId
      ? db.guessLocation.findUnique({
          where: { ticketId_photoId: { ticketId, photoId } },
          select: { coordX: true, coordY: true },
        })
      : Promise.resolve(null),
    db.averageGuessLocation.findUnique({
      where: { photoId },
      select: { coordAvgX: true, coordAvgY: true },
    }),
  ]);

  res.json({ userGuess, average });
});

router.post("/", async (req: Request, res: Response) => {
  const { photoId, ticketId, coordX, coordY } = req.body as {
    photoId?: unknown;
    ticketId?: unknown;
    coordX?: unknown;
    coordY?: unknown;
  };

  if (
    typeof photoId !== "string" ||
    !photoId ||
    typeof ticketId !== "string" ||
    !ticketId ||
    typeof coordX !== "number" ||
    typeof coordY !== "number"
  ) {
    res
      .status(400)
      .json({ error: "photoId, ticketId, coordX, coordY are required" });
    return;
  }

  if (coordX < 0 || coordX > 1 || coordY < 0 || coordY > 1) {
    res
      .status(400)
      .json({ error: "coordX and coordY must be between 0 and 1" });
    return;
  }

  // Verify the ticket and photo exist
  const [ticket, photo] = await Promise.all([
    db.ticket.findUnique({ where: { id: ticketId }, select: { id: true } }),
    db.photo.findUnique({ where: { id: photoId }, select: { id: true } }),
  ]);

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }
  if (!photo) {
    res.status(404).json({ error: "Photo not found" });
    return;
  }

  await db.guessLocation.upsert({
    where: { ticketId_photoId: { ticketId, photoId } },
    create: { photoId, ticketId, coordX, coordY },
    update: { coordX, coordY },
  });

  const agg = await db.guessLocation.aggregate({
    where: { photoId },
    _avg: { coordX: true, coordY: true },
  });

  const coordAvgX = agg._avg.coordX ?? coordX;
  const coordAvgY = agg._avg.coordY ?? coordY;

  const average = await db.averageGuessLocation.upsert({
    where: { photoId },
    create: { photoId, coordAvgX, coordAvgY },
    update: { coordAvgX, coordAvgY },
    select: { coordAvgX: true, coordAvgY: true },
  });

  res.json({ userGuess: { coordX, coordY }, average });
});

export default router;
