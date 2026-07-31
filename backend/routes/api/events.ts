import express from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { roleGuard } from "../../services/auth/middleware.js";

const router = express.Router();

const eventSelect = {
  id: true,
  creatorId: true,
  title: true,
  description: true,
  startTime: true,
  endTime: true,
  privacyLevel: true,
  joinMethods: true,
  inviteCode: true,
  ticketingProvider: true,
  externalEventId: true,
  createdAt: true,
} satisfies Prisma.EventSelect;

/**
 * @openapi
 *   /events:
 *     get:
 *       summary: Lists all events.
 *       responses:
 *         200:
 *           description: "returns an array of event objects"
 */
router.get("/", async (_req, res) => {
  const events = await db.event.findMany({
    select: eventSelect,
    orderBy: { startTime: "asc" },
  });
  res.json(events);
});

/**
 * @openapi
 *   /events/{id}:
 *     get:
 *       summary: Gets a single event by id.
 *       responses:
 *         200:
 *           description: "returns an event object"
 *         404:
 *           description: "event not found"
 */
router.get("/:id", async (req, res) => {
  const event = await db.event.findUnique({
    where: { id: req.params.id },
    select: eventSelect,
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(event);
});

/**
 * @openapi
 *   /events:
 *     post:
 *       summary: Creates a new event.
 *       responses:
 *         201:
 *           description: "returns the created event object"
 *         400:
 *           description: "missing required fields or invalid creatorId"
 */
router.post(
  "/",
  roleGuard("ADMIN", "ORGANIZER", "USER"),
  async (req, res) => {
  const {
    title,
    description,
    startTime,
    endTime,
    privacyLevel,
    joinMethods,
  } = req.body ?? {};

  if (!title || !startTime || !endTime) {
    res
      .status(400)
      .json({ error: "title, startTime, and endTime are required" });
    return;
  }

  try {
    const event = await db.event.create({
      data: {
        creatorId: req.user!.sub,
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        privacyLevel,
        joinMethods,
      },
      select: eventSelect,
    });
    res.status(201).json(event);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2003"
    ) {
      res
        .status(400)
        .json({ error: "creatorId does not reference an existing user" });
      return;
    }
    throw err;
  }
  },
);

/**
 * @openapi
 *   /events/{id}:
 *     patch:
 *       summary: Updates an event's fields.
 *       responses:
 *         200:
 *           description: "returns the updated event object"
 *         404:
 *           description: "event not found"
 */
router.patch(
  "/:id",
  roleGuard("ADMIN", "ORGANIZER", "USER"),
  async (req, res) => {
    const eventId = req.params.id as string;
    const { title, description, startTime, endTime } = req.body ?? {};

    const event = await db.event.findUnique({
      where: { id: eventId },
      select: { id: true, creatorId: true },
    });
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    if (req.user!.role !== "ADMIN" && event.creatorId !== req.user!.sub) {
      res.status(403).json({ error: "You cannot edit this event" });
      return;
    }

    const updated = await db.event.update({
      where: { id: eventId },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(startTime !== undefined && { startTime: new Date(startTime) }),
        ...(endTime !== undefined && { endTime: new Date(endTime) }),
      },
      select: eventSelect,
    });
    res.json(updated);
  },
);

/**
 * @openapi
 *   /events/{id}:
 *     delete:
 *       summary: Deletes an event.
 *       responses:
 *         204:
 *           description: "event deleted"
 *         404:
 *           description: "event not found"
 */
router.delete(
  "/:id",
  roleGuard("ADMIN", "ORGANIZER", "USER"),
  async (req, res) => {
    const eventId = req.params.id as string;
    const event = await db.event.findUnique({
      where: { id: eventId },
      select: { id: true, creatorId: true },
    });
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    if (req.user!.role !== "ADMIN" && event.creatorId !== req.user!.sub) {
      res.status(403).json({ error: "You cannot delete this event" });
      return;
    }
    await db.event.delete({ where: { id: eventId } });
    res.status(204).end();
  },
);

export default router;
