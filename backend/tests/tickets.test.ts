import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";
import { registerAndLogin } from "./helpers/auth.js";

async function createEvent(agent: ReturnType<typeof request.agent>) {
  const res = await agent
    .post("/api/events")
    .send({
      title: "Test Event",
      startTime: "2027-01-01T00:00:00Z",
      endTime: "2027-01-02T00:00:00Z",
      privacyLevel: "public",
    })
    .expect(201);
  return res.body as { id: string };
}

describe("Tickets", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("POST /api/tickets", () => {
    it("rejects an unauthenticated request", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader1", email: "tleader1@example.com" });
      const event = await createEvent(leaderAgent);

      await request(app).post("/api/tickets").send({ eventId: event.id }).expect(401);
    });

    it("rejects a non-organizer trying to create a ticket (403)", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader2", email: "tleader2@example.com" });
      const event = await createEvent(leaderAgent);

      const { agent: strangerAgent } = await registerAndLogin(app, { username: "tstranger2", email: "tstranger2@example.com" });
      await strangerAgent.post("/api/tickets").send({ eventId: event.id }).expect(403);
    });

    it("lets the organizer create a ticket", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader3", email: "tleader3@example.com" });
      const event = await createEvent(leaderAgent);

      const res = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201);
      assert.equal(res.body.eventId, event.id);
      assert.equal(res.body.userId, null);
    });
  });

  describe("PATCH /api/tickets/:id", () => {
    it("claims an unassigned ticket for the caller's own account, ignoring body.userId", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader4", email: "tleader4@example.com" });
      const event = await createEvent(leaderAgent);
      const ticket = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

      const { agent: claimerAgent, user: claimer } = await registerAndLogin(app, { username: "tclaimer4", email: "tclaimer4@example.com" });
      const { agent: victimAgent, user: victim } = await registerAndLogin(app, { username: "tvictim4", email: "tvictim4@example.com" });

      const res = await claimerAgent
        .patch(`/api/tickets/${ticket.id}`)
        .send({ userId: victim.id })
        .expect(200);
      assert.equal(res.body.userId, claimer.id);
      assert.notEqual(res.body.userId, victim.id);
    });

    it("rejects claiming an already-assigned ticket (409)", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader5", email: "tleader5@example.com" });
      const event = await createEvent(leaderAgent);
      const ticket = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

      const { agent: firstAgent, user: first } = await registerAndLogin(app, { username: "tfirst5", email: "tfirst5@example.com" });
      await firstAgent.patch(`/api/tickets/${ticket.id}`).send({ userId: first.id }).expect(200);

      const { agent: secondAgent, user: second } = await registerAndLogin(app, { username: "tsecond5", email: "tsecond5@example.com" });
      await secondAgent.patch(`/api/tickets/${ticket.id}`).send({ userId: second.id }).expect(409);
    });
  });

  describe("DELETE /api/tickets/:id", () => {
    it("lets the organizer delete a ticket", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader6", email: "tleader6@example.com" });
      const event = await createEvent(leaderAgent);
      const ticket = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

      await leaderAgent.delete(`/api/tickets/${ticket.id}`).expect(204);
    });

    it("rejects a non-organizer trying to delete a ticket (403)", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "tleader7", email: "tleader7@example.com" });
      const event = await createEvent(leaderAgent);
      const ticket = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

      const { agent: strangerAgent } = await registerAndLogin(app, { username: "tstranger7", email: "tstranger7@example.com" });
      await strangerAgent.delete(`/api/tickets/${ticket.id}`).expect(403);
    });
  });
});
