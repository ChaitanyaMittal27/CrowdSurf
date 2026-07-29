import express from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";

const router = express.Router();

const authUserSelect = {
    id: true,
    username: true,
    email: true,
    passwordHash: true,
    firstName: true,
    lastName: true,
    displayName: true,
    isVerifiedOrganization: true,
    createdAt: true,
} satisfies Prisma.UserSelect;

type AuthUserRecord = Prisma.UserGetPayload<{ select: typeof authUserSelect }>;

function getUserName(user: Pick<AuthUserRecord, "username" | "firstName" | "lastName" | "displayName">) {
    if (user.displayName) {
        return user.displayName;
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    return fullName || user.username;
}

function createSessionToken(userId: string) {
    return Buffer.from(
        JSON.stringify({
            userId,
            issuedAt: Date.now(),
        }),
    ).toString("base64url");
}

function splitName(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return { firstName: null, lastName: null };
    }

    return {
        firstName: parts[0],
        lastName: parts.length > 1 ? parts.slice(1).join(" ") : null,
    };
}

function toAuthResponse(user: AuthUserRecord) {
    return {
        token: createSessionToken(user.id),
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            name: getUserName(user),
            isVerifiedOrganization: user.isVerifiedOrganization,
            createdAt: user.createdAt,
        },
    };
}

router.post("/register", async (req, res) => {
    const { name, username, email, password, accountType } = req.body ?? {};

    const cleanedName = typeof name === "string" ? name.trim() : "";
    const cleanedUsername = typeof username === "string" ? username.trim() : "";
    const cleanedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanedPassword = typeof password === "string" ? password : "";
    const cleanedAccountType = accountType === "organization" ? "organization" : "person";

    if (!cleanedName || !cleanedUsername || !cleanedEmail || !cleanedPassword) {
        res.status(400).json({ error: "name, username, email, and password are required" });
        return;
    }

    if (cleanedPassword.length < 8) {
        res.status(400).json({ error: "password must be at least 8 characters long" });
        return;
    }

    const nameFields = splitName(cleanedName);
    const passwordHash = await bcrypt.hash(cleanedPassword, 10);

    try {
        const user = await db.user.create({
            data: {
                username: cleanedUsername,
                email: cleanedEmail,
                passwordHash,
                firstName: cleanedAccountType === "person" ? nameFields.firstName : null,
                lastName: cleanedAccountType === "person" ? nameFields.lastName : null,
                displayName: cleanedAccountType === "organization" ? cleanedName : null,
            },
            select: authUserSelect,
        });

        res.status(201).json(toAuthResponse(user));
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
            res.status(409).json({ error: "username or email already in use" });
            return;
        }

        throw err;
    }
});

/**
* @openapi
*    /login:
*        post:
*            summary: logs in with identifier and password
*            requestBody:
*               content:
*                   application/json:
*                       schema:
*                           properties:
*                               identifier: 
*                                   type: string
*                               password:
*                                   type: string
*            responses:
*               200:
*                   description: "returns token and user object"
*               400:
*                   description: "missing id/password"
*               401:
*                   description: "invalid id/password"
 */

router.post("/login", async (req, res) => {
    const { identifier, password } = req.body ?? {};

    const cleanedIdentifier = typeof identifier === "string" ? identifier.trim() : "";
    const cleanedPassword = typeof password === "string" ? password : "";

    if (!cleanedIdentifier || !cleanedPassword) {
        res.status(400).json({ error: "identifier and password are required" });
        return;
    }

    const user = await db.user.findFirst({
        where: {
            OR: [
                { email: cleanedIdentifier.toLowerCase() },
                { username: cleanedIdentifier },
            ],
        },
        select: authUserSelect,
    });

    if (!user) {
        res.status(401).json({ error: "Invalid username, email, or password" });
        return;
    }

    const isPasswordValid = await bcrypt.compare(cleanedPassword, user.passwordHash);
    if (!isPasswordValid) {
        res.status(401).json({ error: "Invalid username, email, or password" });
        return;
    }

    res.json(toAuthResponse(user));
});

export default router;
