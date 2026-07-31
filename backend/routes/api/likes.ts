import express from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { validate } from "../../middleware/validate.js";
import { createLikeSchema } from "../../validation/likes.schema.js";

const router = express.Router();

const likeSelect = {
  photoId: true,
  ticketId: true,
  createdAt: true,
} satisfies Prisma.LikeSelect;

router.get("/", async (req, res) => {
  const { eventId } = req.query;
  if (!eventId || typeof eventId !== "string") {
    res.status(400).json({ error: "eventId query parameter is required" });
    return;
  }
  const likes = await db.like.findMany({
    where: { photo: { eventId } },
    select: likeSelect,
  });
  res.json(likes);
});

router.post("/", validate(createLikeSchema), async (req, res) => {
  const { ticketId, photoId } = req.body;

  const [ticket, photo] = await Promise.all([
    db.ticket.findUnique({ where: { id: ticketId }, select: { eventId: true } }),
    db.photo.findUnique({ where: { id: photoId }, select: { eventId: true } }),
  ]);

  if (!ticket || !photo) {
    res.status(400).json({ error: "ticketId or photoId does not exist" });
    return;
  }

  if (ticket.eventId !== photo.eventId) {
    res.status(400).json({ error: "ticketId and photoId belong to different events" });
    return;
  }

  try {
    const like = await db.like.create({
      data: { ticketId, photoId },
      select: likeSelect,
    });
    res.status(201).json(like);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      res.status(409).json({ error: "Already liked" });
      return;
    }
    throw err;
  }
});

router.delete("/:ticketId/:photoId", async (req, res) => {
  const { ticketId, photoId } = req.params;
  const like = await db.like.findUnique({
    where: { ticketId_photoId: { ticketId, photoId } },
  });
  if (!like) {
    res.status(404).json({ error: "Like not found" });
    return;
  }
  await db.like.delete({ where: { ticketId_photoId: { ticketId, photoId } } });
  res.status(204).end();
});

export default router;
