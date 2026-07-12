import express from "express";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";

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

router.get("/", async (_req, res) => {
    const events = await db.event.findMany({
        select: eventSelect,
        orderBy: { startTime: "asc" },
    });
    res.json(events);
});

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

router.post("/", async (req, res) => {
    const {
        creatorId,
        title,
        description,
        startTime,
        endTime,
        privacyLevel,
        joinMethods,
    } = req.body ?? {};

    if (!title || !startTime || !endTime) {
        res.status(400).json({ error: "title, startTime, and endTime are required" });
        return;
    }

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
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
            res.status(400).json({ error: "creatorId does not reference an existing user" });
            return;
        }
        throw err;
    }
});

export default router;
