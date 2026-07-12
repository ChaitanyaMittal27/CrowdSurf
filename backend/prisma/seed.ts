import bcrypt from "bcryptjs";
import { db } from "../services/db.js";

async function main() {
    const passwordHash = await bcrypt.hash("password123", 10);

    await db.user.upsert({
        where: { username: "johndoe123" },
        update: {},
        create: {
            username: "johndoe123",
            email: "johndoe@example.com",
            passwordHash,
            firstName: "John",
            lastName: "Doe",
        },
    });

    const coachella = await db.user.upsert({
        where: { username: "coachella" },
        update: {},
        create: {
            username: "coachella",
            email: "info@coachella.com",
            passwordHash,
            displayName: "Coachella Festival",
            isVerifiedOrganization: true,
        },
    });

    console.log("Seeded users");

    await db.event.upsert({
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
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.$disconnect();
    });
