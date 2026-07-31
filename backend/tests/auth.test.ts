import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";

const validRegistration = {
  name: "Jane Doe",
  username: "janedoe",
  email: "jane@example.com",
  password: "password123",
};

const userCredentials = {
  identifier: "auth-test-user",
  password: "password123",
};

const adminCredentials = {
  identifier: "auth-test-admin",
  password: "password123",
};

async function createAuthorizationUsers() {
  const passwordHash = await bcrypt.hash(userCredentials.password, 10);

  await db.user.createMany({
    data: [
      {
        username: userCredentials.identifier,
        email: "auth-test-user@crowdsurf.local",
        passwordHash,
        role: "USER",
      },
      {
        username: adminCredentials.identifier,
        email: "auth-test-admin@crowdsurf.local",
        passwordHash,
        role: "ADMIN",
      },
    ],
  });
}

describe("Auth", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("POST /api/auth/register", () => {
    it("registers a new user and returns a token", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send(validRegistration)
        .expect(201);

      assert.equal(res.body.data.user.username, validRegistration.username);
      assert.ok(res.body.data.token);
    });

    it("rejects registration with missing fields", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ username: "janedoe" })
        .expect(400);

      assert.ok(res.body.error);
    });

    it("rejects a password shorter than 8 characters", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ ...validRegistration, password: "short" })
        .expect(400);

      assert.ok(res.body.error);
    });

    it("rejects a duplicate username or email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send(validRegistration)
        .expect(201);

      const res = await request(app)
        .post("/api/auth/register")
        .send(validRegistration)
        .expect(409);

      assert.ok(res.body.error);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send(validRegistration);
    });

    it("logs in with a valid username and password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          identifier: validRegistration.username,
          password: validRegistration.password,
        })
        .expect(200);

      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.username, validRegistration.username);
    });

    it("logs in with a valid email and password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          identifier: validRegistration.email,
          password: validRegistration.password,
        })
        .expect(200);

      assert.ok(res.body.data.token);
    });

    it("rejects an incorrect password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          identifier: validRegistration.username,
          password: "wrongpassword",
        })
        .expect(401);

      assert.ok(res.body.error);
    });

    it("rejects an unknown identifier", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ identifier: "nobody", password: "password123" })
        .expect(401);

      assert.ok(res.body.error);
    });

    it("rejects a login with an empty identifier and password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ identifier: "", password: "" })
        .expect(400);

      assert.ok(res.body.error);
    });
  });

  describe("admin authorization", () => {
    beforeEach(createAuthorizationUsers);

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

      await agent.post("/api/auth/login").send(userCredentials).expect(200);

      const response = await agent.get("/api/admin/users").expect(403);
      assert.match(response.body.error, /role does not permit/i);
    });

    it("allows an admin to use the admin API", async () => {
      const agent = request.agent(app);

      await agent.post("/api/auth/login").send(adminCredentials).expect(200);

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
});
