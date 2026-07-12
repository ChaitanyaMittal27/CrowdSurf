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

    await db.user.upsert({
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
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.$disconnect();
    });
