import express from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";

const router = express.Router();

const publicUserSelect = {
    id: true,
    username: true,
    email: true,
    firstName: true,
    lastName: true,
    displayName: true,
    isVerifiedOrganization: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

router.get("/", async (_req, res) => {
    const users = await db.user.findMany({
        select: publicUserSelect,
        orderBy: { createdAt: "asc" },
    });
    res.json(users);
});

router.get("/:id", async (req, res) => {
    const user = await db.user.findUnique({
        where: { id: req.params.id },
        select: publicUserSelect,
    });
    if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
    }
    res.json(user);
});

router.post("/", async (req, res) => {
    const { username, email, password, firstName, lastName, displayName } = req.body ?? {};
    if (!username || !email || !password) {
        res.status(400).json({ error: "username, email, and password are required" });
        return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const user = await db.user.create({
            data: { username, email, passwordHash, firstName, lastName, displayName },
            select: publicUserSelect,
        });
        res.status(201).json(user);
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
            res.status(409).json({ error: "username or email already in use" });
            return;
        }
        throw err;
    }
});

export default router;
