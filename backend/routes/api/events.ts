import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { validate } from "../../middleware/validate.js";
import {
  createEventSchema,
  patchEventSchema,
} from "../../validation/events.schema.js";
import { isEventLeader } from "../../services/eventMembership.js";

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

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: "401 Unauthorized" });
    return;
  }
  next();
}

async function requireEventLeader(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (req.user!.role === "ADMIN") {
    next();
    return;
  }

  const eventId = String(req.params.id);
  if (!(await isEventLeader(eventId, req.user!.sub))) {
    res.status(403).json({
      error: "Your role does not permit you access to this resource.",
    });
    return;
  }
  next();
}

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
    where: { id: String(req.params.id) },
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
 *       summary: Creates a new event. The caller becomes the event's leader.
 *       responses:
 *         201:
 *           description: "returns the created event object"
 *         400:
 *           description: "missing required fields"
 *         401:
 *           description: "not logged in"
 */
router.post("/", requireAuth, validate(createEventSchema), async (req, res) => {
  const {
    title,
    description,
    startTime,
    endTime,
    privacyLevel,
    joinMethods,
    inviteCode,
  } = req.body;

  const event = await db.$transaction(async (tx) => {
    const created = await tx.event.create({
      data: {
        creatorId: req.user!.sub,
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        privacyLevel,
        joinMethods,
        inviteCode,
      },
      select: eventSelect,
    });

    await tx.eventMember.create({
      data: {
        eventId: created.id,
        userId: req.user!.sub,
        eventRole: "event_leader",
      },
    });

    return created;
  });

  res.status(201).json(event);
});

router.post("/:id/join", requireAuth, async (req, res) => {
  const eventId = String(req.params.id);
  const { inviteCode } = req.body ?? {};

  const event = await db.event.findUnique({
    where: { id: eventId },
    select: { id: true, privacyLevel: true, joinMethods: true, inviteCode: true },
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const existingMembership = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: req.user!.sub } },
    select: { eventId: true },
  });
  if (existingMembership) {
    res.status(409).json({ error: "Already a member of this event" });
    return;
  }

  if (event.privacyLevel !== "public") {
    if (!event.joinMethods.includes("code")) {
      res.status(400).json({
        error: "This event does not support joining by invite code",
      });
      return;
    }

    if (
      typeof inviteCode !== "string" ||
      !inviteCode ||
      inviteCode !== event.inviteCode
    ) {
      res.status(403).json({ error: "Missing or invalid invite code" });
      return;
    }
  }
  const membership = await db.eventMember.create({
    data: {
      eventId,
      userId: req.user!.sub,
      eventRole: "event_participant",
    },
    select: { eventId: true, userId: true, eventRole: true, joinedAt: true },
  });

  res.status(201).json(membership);
});

router.delete("/:id/join", requireAuth, async (req, res) => {
  const eventId = String(req.params.id);

  const membership = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: req.user!.sub } },
    select: { eventRole: true },
  });
  if (!membership) {
    res.status(404).json({ error: "Not a member of this event" });
    return;
  }

  if (membership.eventRole === "event_leader") {
    res.status(400).json({
      error:
        "The event leader cannot leave. Delete the event instead.",
    });
    return;
  }

  await db.eventMember.delete({
    where: { eventId_userId: { eventId, userId: req.user!.sub } },
  });
  res.status(204).end();
});

router.post("/:id/join-requests", requireAuth, async (req, res) => {
  const eventId = String(req.params.id);

  const event = await db.event.findUnique({
    where: { id: eventId },
    select: { id: true, privacyLevel: true, joinMethods: true },
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  if (event.privacyLevel === "public" || !event.joinMethods.includes("approval")) {
    res.status(400).json({
      error: "This event does not support joining by approval",
    });
    return;
  }

  const existingMembership = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: req.user!.sub } },
    select: { eventId: true },
  });
  if (existingMembership) {
    res.status(409).json({ error: "Already a member of this event" });
    return;
  }

  try {
    const joinRequest = await db.eventJoinRequest.create({
      data: { eventId, userId: req.user!.sub },
      select: { id: true, eventId: true, userId: true, status: true, createdAt: true },
    });
    res.status(201).json(joinRequest);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      res.status(409).json({ error: "Already requested to join this event" });
      return;
    }
    throw err;
  }
});

router.get("/:id/join-requests", requireAuth, requireEventLeader, async (req, res) => {
  const eventId = String(req.params.id);
  const requests = await db.eventJoinRequest.findMany({
    where: { eventId, status: "pending" },
    select: { id: true, eventId: true, userId: true, status: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  res.json(requests);
});

router.post(
  "/:id/join-requests/:requestId/approve",
  requireAuth,
  requireEventLeader,
  async (req, res) => {
    const eventId = String(req.params.id);
    const requestId = String(req.params.requestId);

    const joinRequest = await db.eventJoinRequest.findUnique({
      where: { id: requestId, eventId },
      select: { id: true, userId: true },
    });
    if (!joinRequest) {
      res.status(404).json({ error: "Join request not found" });
      return;
    }

    const membership = await db.$transaction(async (tx) => {
      const created = await tx.eventMember.create({
        data: { eventId, userId: joinRequest.userId, eventRole: "event_participant" },
        select: { eventId: true, userId: true, eventRole: true, joinedAt: true },
      });
      await tx.eventJoinRequest.delete({ where: { id: requestId } });
      return created;
    });

    res.status(201).json(membership);
  },
);

router.delete("/:id/join-requests/:requestId", requireAuth, async (req, res) => {
  const eventId = String(req.params.id);
  const requestId = String(req.params.requestId);

  const joinRequest = await db.eventJoinRequest.findUnique({
    where: { id: requestId, eventId },
    select: { id: true, userId: true },
  });
  if (!joinRequest) {
    res.status(404).json({ error: "Join request not found" });
    return;
  }

  if (joinRequest.userId !== req.user!.sub) {
    if (!(await isEventLeader(eventId, req.user!.sub))) {
      res.status(403).json({
        error: "Your role does not permit you access to this resource.",
      });
      return;
    }
  }

  await db.eventJoinRequest.delete({ where: { id: requestId } });
  res.status(204).end();
});

/**
 * @openapi
 *   /events/{id}:
 *     patch:
 *       summary: Updates an event's fields. Only the event's leader/moderator may do this.
 *       responses:
 *         200:
 *           description: "returns the updated event object"
 *         401:
 *           description: "not logged in"
 *         403:
 *           description: "not a leader/moderator of this event"
 *         404:
 *           description: "event not found"
 */
router.patch(
  "/:id",
  requireAuth,
  requireEventLeader,
  validate(patchEventSchema),
  async (req, res) => {
    const { title, description, startTime, endTime } = req.body;
    const id = String(req.params.id);

    const event = await db.event.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }

    const updated = await db.event.update({
      where: { id },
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
 *       summary: Deletes an event. Only the event's leader/moderator may do this.
 *       responses:
 *         204:
 *           description: "event deleted"
 *         401:
 *           description: "not logged in"
 *         403:
 *           description: "not a leader/moderator of this event"
 *         404:
 *           description: "event not found"
 */
router.delete("/:id", requireAuth, requireEventLeader, async (req, res) => {
  const id = String(req.params.id);

  const event = await db.event.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  await db.event.delete({ where: { id } });
  res.status(204).end();
});

export default router;
