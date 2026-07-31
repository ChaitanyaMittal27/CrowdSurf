import "dotenv/config";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app.js";
import { db } from "../services/db.js";

const userCredentials = {
  identifier: "auth-test-user",
  password: "password123",
};

const adminCredentials = {
  identifier: "auth-test-admin",
  password: "password123",
};

before(async () => {
  const passwordHash = await bcrypt.hash(userCredentials.password, 10);

  await db.user.upsert({
    where: { username: userCredentials.identifier },
    update: {
      passwordHash,
      role: "USER",
    },
    create: {
      username: userCredentials.identifier,
      email: "auth-test-user@crowdsurf.local",
      passwordHash,
      role: "USER",
    },
  });

  await db.user.upsert({
    where: { username: adminCredentials.identifier },
    update: {
      passwordHash,
      role: "ADMIN",
    },
    create: {
      username: adminCredentials.identifier,
      email: "auth-test-admin@crowdsurf.local",
      passwordHash,
      role: "ADMIN",
    },
  });
});

after(async () => {
  await db.user.deleteMany({
    where: {
      username: {
        in: [userCredentials.identifier, adminCredentials.identifier],
      },
    },
  });
  await db.$disconnect();
});

describe("Authentication and admin authorization", () => {
  it("rejects a login with missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ identifier: "", password: "" })
      .expect(400);

    assert.equal(response.body.error, "identifier and password are required");
  });

  it("returns the user's role and sets an access cookie", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send(userCredentials)
      .expect(200);

    assert.equal(response.body.data.user.username, userCredentials.identifier);
    assert.equal(response.body.data.user.role, "USER");
    assert.match(String(response.headers["set-cookie"]), /auth-token=/);
  });

  it("rejects a regular user from the admin API", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send(userCredentials)
      .expect(200);

    const response = await agent.get("/api/admin/users").expect(403);
    assert.match(response.body.error, /role does not permit/i);
  });

  it("allows an admin to use the admin API", async () => {
    const agent = request.agent(app);

    await agent
      .post("/api/auth/login")
      .send(adminCredentials)
      .expect(200);

    const response = await agent.get("/api/admin/users").expect(200);
    assert.ok(Array.isArray(response.body));
    assert.ok(
      response.body.some(
        (user: { username: string; role: string }) =>
          user.username === adminCredentials.identifier &&
          user.role === "ADMIN",
      ),
    );
  });
});
