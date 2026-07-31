import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";

const validRegistration = {
  name: "Jane Doe",
  username: "janedoe",
  email: "jane@example.com",
  password: "password123",
};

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
});
