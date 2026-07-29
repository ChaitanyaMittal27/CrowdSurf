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

router.get("/", async (req, res) => {
  const { eventId } = req.query;

  if (!eventId || typeof eventId !== "string") {
    res.status(400).json({ error: "eventId query parameter is required" });
    return;
  }

  const tickets = await db.ticket.findMany({
    where: { eventId },
    select: ticketSelect,
    orderBy: { createdAt: "asc" },
  });
  res.json(tickets);
});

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
