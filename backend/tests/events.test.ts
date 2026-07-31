import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";
import { registerAndLogin } from "./helpers/auth.js";

function makeEventBody(overrides: Record<string, unknown> = {}) {
  return {
    title: "Test Event",
    startTime: "2027-01-01T00:00:00Z",
    endTime: "2027-01-02T00:00:00Z",
    privacyLevel: "private",
    joinMethods: ["code"],
    ...overrides,
  };
}

describe("Events", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("POST /api/events", () => {
    it("rejects an unauthenticated request", async () => {
      await request(app).post("/api/events").send(makeEventBody()).expect(401);
    });

    it("creates an event and makes the creator its leader", async () => {
      const { agent, user } = await registerAndLogin(app);

      const res = await agent.post("/api/events").send(makeEventBody()).expect(201);
      assert.equal(res.body.creatorId, user.id);

      const membership = await db.eventMember.findUnique({
        where: { eventId_userId: { eventId: res.body.id, userId: user.id } },
      });
      assert.equal(membership?.eventRole, "event_leader");
    });
  });

  describe("POST /api/events/:id/join", () => {
    async function createEvent(agent: ReturnType<typeof request.agent>, overrides = {}) {
      const res = await agent
        .post("/api/events")
        .send(makeEventBody(overrides))
        .expect(201);
      return res.body as { id: string; inviteCode: string | null };
    }

    it("lets anyone join a public event without a code", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "leader1", email: "leader1@example.com" });
      const event = await createEvent(leaderAgent, { privacyLevel: "public", inviteCode: undefined });

      const { agent: joinerAgent, user: joiner } = await registerAndLogin(app, { username: "joiner1", email: "joiner1@example.com" });
      await joinerAgent.post(`/api/events/${event.id}/join`).send({}).expect(201);

      const membership = await db.eventMember.findUnique({
        where: { eventId_userId: { eventId: event.id, userId: joiner.id } },
      });
      assert.equal(membership?.eventRole, "event_participant");
    });

    it("rejects joining a private event with a missing/wrong invite code", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "leader2", email: "leader2@example.com" });
      const event = await leaderAgent
        .post("/api/events")
        .send(makeEventBody({ privacyLevel: "private", joinMethods: ["code"], inviteCode: "SECRET123" }))
        .expect(201)
        .then((r) => r.body);

      const { agent: joinerAgent } = await registerAndLogin(app, { username: "joiner2", email: "joiner2@example.com" });
      await joinerAgent
        .post(`/api/events/${event.id}/join`)
        .send({ inviteCode: "WRONG" })
        .expect(403);
    });

    it("lets a user join a private event with the correct invite code", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "leader3", email: "leader3@example.com" });
      const event = await leaderAgent
        .post("/api/events")
        .send(makeEventBody({ privacyLevel: "private", joinMethods: ["code"], inviteCode: "SECRET123" }))
        .expect(201)
        .then((r) => r.body);

      const { agent: joinerAgent, user: joiner } = await registerAndLogin(app, { username: "joiner3", email: "joiner3@example.com" });
      await joinerAgent
        .post(`/api/events/${event.id}/join`)
        .send({ inviteCode: "SECRET123" })
        .expect(201);

      const membership = await db.eventMember.findUnique({
        where: { eventId_userId: { eventId: event.id, userId: joiner.id } },
      });
      assert.ok(membership);
    });
  });

  describe("PATCH /api/events/:id", () => {
    it("allows the event leader to edit the event", async () => {
      const { agent } = await registerAndLogin(app);
      const event = await agent.post("/api/events").send(makeEventBody()).expect(201).then((r) => r.body);

      const res = await agent
        .patch(`/api/events/${event.id}`)
        .send({ title: "Updated Title" })
        .expect(200);
      assert.equal(res.body.title, "Updated Title");
    });

    it("allows an admin to edit another user's event", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, {
        username: "leader-admin-test",
        email: "leader-admin-test@example.com",
      });
      const event = await leaderAgent
        .post("/api/events")
        .send(makeEventBody())
        .expect(201)
        .then((response) => response.body);

      const adminCredentials = {
        username: "event-admin",
        email: "event-admin@example.com",
        password: "password123",
      };
      const { agent: adminAgent, user: admin } = await registerAndLogin(
        app,
        adminCredentials,
      );
      await db.user.update({
        where: { id: admin.id },
        data: { role: "ADMIN" },
      });
      await adminAgent
        .post("/api/auth/login")
        .send({
          identifier: adminCredentials.username,
          password: adminCredentials.password,
        })
        .expect(200);

      const response = await adminAgent
        .patch(`/api/events/${event.id}`)
        .send({ title: "Updated by Admin" })
        .expect(200);

      assert.equal(response.body.title, "Updated by Admin");
    });

    it("rejects a non-member trying to edit the event (403)", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "leader4", email: "leader4@example.com" });
      const event = await leaderAgent.post("/api/events").send(makeEventBody()).expect(201).then((r) => r.body);

      const { agent: strangerAgent } = await registerAndLogin(app, { username: "stranger4", email: "stranger4@example.com" });
      await strangerAgent
        .patch(`/api/events/${event.id}`)
        .send({ title: "Hacked Title" })
        .expect(403);
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("allows the event leader to delete the event", async () => {
      const { agent } = await registerAndLogin(app);
      const event = await agent.post("/api/events").send(makeEventBody()).expect(201).then((r) => r.body);

      await agent.delete(`/api/events/${event.id}`).expect(204);
    });

    it("rejects a non-member trying to delete the event (403)", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "leader5", email: "leader5@example.com" });
      const event = await leaderAgent.post("/api/events").send(makeEventBody()).expect(201).then((r) => r.body);

      const { agent: strangerAgent } = await registerAndLogin(app, { username: "stranger5", email: "stranger5@example.com" });
      await strangerAgent.delete(`/api/events/${event.id}`).expect(403);
    });
  });
});
