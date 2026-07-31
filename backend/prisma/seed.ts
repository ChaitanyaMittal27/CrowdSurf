import bcrypt from "bcryptjs";
import { db } from "../services/db.js";
import fs from "node:fs";
import path from "node:path";

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. users
  await db.user.upsert({
    where: { username: "johndoe123" },
    update: { role: "USER" },
    create: {
      username: "johndoe123",
      email: "johndoe@example.com",
      passwordHash,
      firstName: "John",
      lastName: "Doe",
      role: "USER",
    },
  });

  await db.user.upsert({
    where: { username: "admin" },
    update: {
      email: "admin@crowdsurf.test",
      role: "ADMIN",
      passwordHash,
      displayName: "CrowdSurf Admin",
    },
    create: {
      username: "admin",
      email: "admin@crowdsurf.test",
      passwordHash,
      displayName: "CrowdSurf Admin",
      role: "ADMIN",
    },
  });

  const coachella = await db.user.upsert({
    where: { username: "coachella" },
    update: {
      isVerifiedOrganization: true,
      role: "ORGANIZER",
    },
    create: {
      username: "coachella",
      email: "info@coachella.com",
      passwordHash,
      displayName: "Coachella Festival",
      isVerifiedOrganization: true,
      role: "ORGANIZER",
    },
  });

  await db.user.upsert({
    where: { username: "admin" },
    update: { role: "ADMIN" },
    create: {
      username: "admin",
      email: "admin@crowdsurf.local",
      passwordHash,
      displayName: "CrowdSurf Admin",
      role: "ADMIN",
    },
  });
  console.log("Seeded users");

  // 2. events
  const coachellaEvent = await db.event.upsert({
    where: { inviteCode: "COACHELLA2027" },
    update: {},
    create: {
      creatorId: coachella.id,
      title: "Coachella 2027",
      description: "Annual music and arts festival",
      startTime: new Date("2027-04-09T18:00:00Z"),
      endTime: new Date("2027-04-11T23:00:00Z"),
      privacyLevel: "public",
      joinMethods: ["code"],
      inviteCode: "COACHELLA2027",
    },
  });
  console.log("Seeded events");

  // 3. photo
  // Hardcoded path: backend/prisma/seed-assets/seed-photo.jpg
  const seedPhotoFilename = "seed-photo.jpg";
  const seedPhotoSource = "prisma/seed-assets/seed-photo.jpg";
  const seedPhotoDest = "uploads/seed-photo.jpg";

  if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads", { recursive: true });
  }
  fs.copyFileSync(seedPhotoSource, seedPhotoDest);

  await db.photo.upsert({
    where: { url: seedPhotoFilename },
    update: {},
    create: {
      url: seedPhotoFilename,
      eventId: coachellaEvent.id,
    },
  });

  console.log("Seeded photo");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
