import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";
import { registerAndLogin } from "./helpers/auth.js";

async function createEventWithTicketAndPhoto(agent: ReturnType<typeof request.agent>) {
  const event = await agent
    .post("/api/events")
    .send({
      title: "Test Event",
      startTime: "2027-01-01T00:00:00Z",
      endTime: "2027-01-02T00:00:00Z",
      privacyLevel: "public",
    })
    .expect(201)
    .then((r) => r.body);

  const ticket = await agent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

  const photo = await db.photo.create({
    data: { url: `test-${Date.now()}.jpg`, eventId: event.id },
    select: { id: true, eventId: true },
  });

  return { event, ticket, photo };
}

describe("Likes", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("POST /api/likes", () => {
    it("creates a like when the ticket and photo belong to the same event", async () => {
      const { agent } = await registerAndLogin(app, { username: "lleader1", email: "lleader1@example.com" });
      const { ticket, photo } = await createEventWithTicketAndPhoto(agent);

      const res = await agent
        .post("/api/likes")
        .send({ ticketId: ticket.id, photoId: photo.id })
        .expect(201);
      assert.equal(res.body.ticketId, ticket.id);
      assert.equal(res.body.photoId, photo.id);
    });

    it("rejects a ticket/photo pair from different events", async () => {
      const { agent: agentA } = await registerAndLogin(app, { username: "lleader2a", email: "lleader2a@example.com" });
      const { ticket } = await createEventWithTicketAndPhoto(agentA);

      const { agent: agentB } = await registerAndLogin(app, { username: "lleader2b", email: "lleader2b@example.com" });
      const { photo: photoB } = await createEventWithTicketAndPhoto(agentB);

      await agentA
        .post("/api/likes")
        .send({ ticketId: ticket.id, photoId: photoB.id })
        .expect(400);
    });

    it("rejects a duplicate like (409)", async () => {
      const { agent } = await registerAndLogin(app, { username: "lleader3", email: "lleader3@example.com" });
      const { ticket, photo } = await createEventWithTicketAndPhoto(agent);

      await agent.post("/api/likes").send({ ticketId: ticket.id, photoId: photo.id }).expect(201);
      await agent.post("/api/likes").send({ ticketId: ticket.id, photoId: photo.id }).expect(409);
    });
  });

  describe("DELETE /api/likes/:ticketId/:photoId", () => {
    it("removes an existing like", async () => {
      const { agent } = await registerAndLogin(app, { username: "lleader4", email: "lleader4@example.com" });
      const { ticket, photo } = await createEventWithTicketAndPhoto(agent);

      await agent.post("/api/likes").send({ ticketId: ticket.id, photoId: photo.id }).expect(201);
      await agent.delete(`/api/likes/${ticket.id}/${photo.id}`).expect(204);

      const like = await db.like.findUnique({
        where: { ticketId_photoId: { ticketId: ticket.id, photoId: photo.id } },
      });
      assert.equal(like, null);
    });

    it("returns 404 for a like that doesn't exist", async () => {
      const { agent } = await registerAndLogin(app, { username: "lleader5", email: "lleader5@example.com" });
      const { ticket, photo } = await createEventWithTicketAndPhoto(agent);

      await agent.delete(`/api/likes/${ticket.id}/${photo.id}`).expect(404);
    });
  });
});
