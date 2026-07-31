import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";
import { registerAndLogin } from "./helpers/auth.js";

async function loginAsAdmin() {
  const passwordHash = await bcrypt.hash("password123", 10);
  await db.user.create({
    data: {
      username: "users-test-admin",
      email: "users-test-admin@crowdsurf.local",
      passwordHash,
      role: "ADMIN",
    },
  });

  const agent = request.agent(app);
  await agent
    .post("/api/auth/login")
    .send({ identifier: "users-test-admin", password: "password123" })
    .expect(200);
  return agent;
}

describe("Users", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("GET /api/users", () => {
    it("lists public user fields without exposing the password hash", async () => {
      const admin = await loginAsAdmin();

      const res = await admin.get("/api/users").expect(200);
      assert.ok(res.body.some((u: { username: string }) => u.username === "users-test-admin"));
      assert.equal(res.body[0].passwordHash, undefined);
    });
  });

  describe("GET /api/users/:id", () => {
    it("returns a single user by id", async () => {
      const admin = await loginAsAdmin();
      const { user } = await registerAndLogin(app, { username: "getuser1", email: "getuser1@example.com" });

      const res = await admin.get(`/api/users/${user.id}`).expect(200);
      assert.equal(res.body.username, "getuser1");
    });

    it("returns 404 for an unknown id", async () => {
      const admin = await loginAsAdmin();
      await admin
        .get("/api/users/00000000-0000-0000-0000-000000000000")
        .expect(404);
    });
  });

  describe("POST /api/users", () => {
    it("creates a user", async () => {
      const admin = await loginAsAdmin();
      const res = await admin
        .post("/api/users")
        .send({ username: "newuser1", email: "newuser1@example.com", password: "password123" })
        .expect(201);
      assert.equal(res.body.username, "newuser1");
    });

    it("rejects missing required fields", async () => {
      const admin = await loginAsAdmin();
      await admin
        .post("/api/users")
        .send({ username: "incomplete1" })
        .expect(400);
    });

    it("rejects a duplicate username or email (409)", async () => {
      const admin = await loginAsAdmin();
      await admin
        .post("/api/users")
        .send({ username: "dupuser1", email: "dupuser1@example.com", password: "password123" })
        .expect(201);

      await admin
        .post("/api/users")
        .send({ username: "dupuser1", email: "different@example.com", password: "password123" })
        .expect(409);
    });
  });
});
