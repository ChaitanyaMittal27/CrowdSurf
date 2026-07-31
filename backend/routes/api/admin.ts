import express from "express";
import {
  Prisma,
  type Role,
} from "../../app/generated/prisma/client.js";
import { db } from "../../services/db.js";
import { roleGuard } from "../../services/auth/middleware.js";

const router = express.Router();

router.use(roleGuard("ADMIN"));

const adminUserSelect = {
  id: true,
  username: true,
  email: true,
  firstName: true,
  lastName: true,
  displayName: true,
  role: true,
  isVerifiedOrganization: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

type AdminUserRecord = Prisma.UserGetPayload<{
  select: typeof adminUserSelect;
}>;

function getName(
  user: Pick<
    AdminUserRecord,
    "username" | "firstName" | "lastName" | "displayName"
  >,
) {
  if (user.displayName) return user.displayName;

  const fullName = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  return fullName || user.username;
}

function toAdminUser(user: AdminUserRecord) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    name: getName(user),
    role: user.role,
    isVerifiedOrganization: user.isVerifiedOrganization,
    createdAt: user.createdAt,
  };
}

router.get("/users", async (req, res) => {
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const where: Prisma.UserWhereInput | undefined = search
    ? {
        OR: [
          { username: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { firstName: { contains: search, mode: "insensitive" } },
          { lastName: { contains: search, mode: "insensitive" } },
          { displayName: { contains: search, mode: "insensitive" } },
        ],
      }
    : undefined;

  const users = await db.user.findMany({
    ...(where && { where }),
    select: adminUserSelect,
    orderBy: { createdAt: "asc" },
  });

  res.json(users.map(toAdminUser));
});

router.patch("/users/:id/role", async (req, res) => {
  const role = req.body?.role as Role | undefined;
  const assignableRoles: Role[] = ["USER", "ORGANIZER", "NONE"];

  if (!role || !assignableRoles.includes(role)) {
    res.status(400).json({ error: "role must be USER, ORGANIZER, or NONE" });
    return;
  }

  const currentUser = await db.user.findUnique({
    where: { id: req.params.id },
    select: { role: true },
  });

  if (!currentUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (currentUser.role === "ADMIN") {
    res.status(403).json({ error: "Admin roles cannot be changed here" });
    return;
  }

  const user = await db.user.update({
    where: { id: req.params.id },
    data: { role },
    select: adminUserSelect,
  });

  res.json(toAdminUser(user));
});

const adminEventSelect = {
  id: true,
  title: true,
  description: true,
  startTime: true,
  endTime: true,
  privacyLevel: true,
  creator: {
    select: {
      id: true,
      username: true,
      firstName: true,
      lastName: true,
      displayName: true,
    },
  },
} satisfies Prisma.EventSelect;

type AdminEventRecord = Prisma.EventGetPayload<{
  select: typeof adminEventSelect;
}>;

router.get("/events", async (req, res) => {
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const where: Prisma.EventWhereInput | undefined = search
    ? {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          {
            creator: {
              is: {
                OR: [
                  { username: { contains: search, mode: "insensitive" } },
                  { firstName: { contains: search, mode: "insensitive" } },
                  { lastName: { contains: search, mode: "insensitive" } },
                  { displayName: { contains: search, mode: "insensitive" } },
                ],
              },
            },
          },
        ],
      }
    : undefined;

  const events: AdminEventRecord[] = await db.event.findMany({
    ...(where && { where }),
    select: adminEventSelect,
    orderBy: { startTime: "asc" },
  });

  res.json(
    events.map(({ creator, ...event }) => ({
      ...event,
      organizer: creator
        ? {
            id: creator.id,
            username: creator.username,
            name: getName(creator),
          }
        : null,
    })),
  );
});

export default router;
