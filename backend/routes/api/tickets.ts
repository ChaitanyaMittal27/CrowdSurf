import express, { type NextFunction, type Request, type Response } from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { validate } from "../../middleware/validate.js";
import { isEventLeader } from "../../services/eventMembership.js";
import {
  createTicketSchema,
  patchTicketSchema,
} from "../../validation/tickets.schema.js";

const router = express.Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: "401 Unauthorized" });
    return;
  }
  next();
}

const ticketSelect = {
  id: true,
  eventId: true,
  userId: true,
  createdAt: true,
} satisfies Prisma.TicketSelect;

/**
 * @openapi
 *   /tickets/{id}:
 *     get:
 *       summary: Gets a single ticket by id.
 *       responses:
 *         200:
 *           description: "returns a ticket object"
 *         404:
 *           description: "ticket not found"
 */
router.get("/:id", async (req, res) => {
  const ticket = await db.ticket.findUnique({
    where: { id: req.params.id },
    select: ticketSelect,
  });
  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }
  res.json(ticket);
});

/**
 * @openapi
 *   /tickets:
 *     get:
 *       summary: Lists tickets for a given event.
 *       responses:
 *         200:
 *           description: "returns an array of ticket objects"
 *         400:
 *           description: "eventId query parameter is required"
 */
router.get("/", async (req, res) => {
  const { eventId, userId } = req.query;

  if (userId && typeof userId === "string") {
    const tickets = await db.ticket.findMany({
      where: { userId },
      select: ticketSelect,
      orderBy: { createdAt: "asc" },
    });
    res.json(tickets);
    return;
  }

  if (!eventId || typeof eventId !== "string") {
    res.status(400).json({ error: "eventId or userId query parameter is required" });
    return;
  }

  const tickets = await db.ticket.findMany({
    where: { eventId },
    select: ticketSelect,
    orderBy: { createdAt: "asc" },
  });
  res.json(tickets);
});

/**
 * @openapi
 *   /tickets:
 *     post:
 *       summary: Creates a new ticket.
 *       responses:
 *         201:
 *           description: "returns the created ticket object"
 *         400:
 *           description: "missing eventId or invalid eventId/userId reference"
 */
router.post("/", requireAuth, validate(createTicketSchema), async (req, res) => {
  const { eventId, userId } = req.body;

  if (!(await isEventLeader(eventId, req.user!.sub))) {
    res.status(403).json({
      error: "Your role does not permit you access to this resource.",
    });
    return;
  }

  try {
    const ticket = await db.ticket.create({
      data: { eventId, userId: userId ?? null },
      select: ticketSelect,
    });
    res.status(201).json(ticket);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2003"
    ) {
      res
        .status(400)
        .json({
          error: "eventId or userId does not reference an existing record",
        });
      return;
    }
    throw err;
  }
});

router.patch("/:id", requireAuth, validate(patchTicketSchema), async (req, res) => {
  const id = String(req.params.id);
  const ticket = await db.ticket.findUnique({
    where: { id },
    select: ticketSelect,
  });

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }

  if (ticket.userId !== null) {
    res.status(409).json({ error: "Ticket is already assigned to another account" });
    return;
  }

  const updated = await db.ticket.update({
    where: { id },
    data: { userId: req.user!.sub },
    select: ticketSelect,
  });

  res.json(updated);
});

/**
 * @openapi
 *   /tickets/{id}:
 *     delete:
 *       summary: Deletes a ticket.
 *       responses:
 *         204:
 *           description: "ticket deleted"
 *         404:
 *           description: "ticket not found"
 */
router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const ticket = await db.ticket.findUnique({
    where: { id },
    select: { id: true, eventId: true },
  });

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }

  if (!(await isEventLeader(ticket.eventId, req.user!.sub))) {
    res.status(403).json({
      error: "Your role does not permit you access to this resource.",
    });
    return;
  }

  await db.ticket.delete({ where: { id } });
  res.status(204).end();
});

export default router;
