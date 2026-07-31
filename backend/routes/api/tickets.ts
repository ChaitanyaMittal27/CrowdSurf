import express from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";

const router = express.Router();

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
router.post("/", async (req, res) => {
  const { eventId, userId } = req.body ?? {};

  if (!eventId) {
    res.status(400).json({ error: "eventId is required" });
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

router.patch("/:id", async (req, res) => {
  const { userId } = req.body ?? {};

  if (!userId || typeof userId !== "string") {
    res.status(400).json({ error: "userId is required" });
    return;
  }

  const ticket = await db.ticket.findUnique({
    where: { id: req.params.id },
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
    where: { id: req.params.id },
    data: { userId },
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
router.delete("/:id", async (req, res) => {
  const ticket = await db.ticket.findUnique({
    where: { id: req.params.id },
    select: { id: true },
  });

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }

  await db.ticket.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;
