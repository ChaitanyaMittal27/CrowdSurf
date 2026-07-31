import express from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { validate } from "../../middleware/validate.js";
import {
  createEventSchema,
  patchEventSchema,
} from "../../validation/events.schema.js";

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
router.post("/", validate(createEventSchema), async (req, res) => {
  const {
    creatorId,
    title,
    description,
    startTime,
    endTime,
    privacyLevel,
    joinMethods,
  } = req.body;

  try {
    const event = await db.event.create({
      data: {
        creatorId,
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
});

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
router.patch("/:id", validate(patchEventSchema), async (req, res) => {
  const { title, description, startTime, endTime } = req.body;

  const event = await db.event.findUnique({
    where: { id: req.params.id },
    select: { id: true },
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const updated = await db.event.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(startTime !== undefined && { startTime: new Date(startTime) }),
      ...(endTime !== undefined && { endTime: new Date(endTime) }),
    },
    select: eventSelect,
  });
  res.json(updated);
});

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
router.delete("/:id", async (req, res) => {
  const event = await db.event.findUnique({
    where: { id: req.params.id },
    select: { id: true },
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  await db.event.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;
