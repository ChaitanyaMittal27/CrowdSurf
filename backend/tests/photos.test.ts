import "dotenv/config";
import { after, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import { db } from "../services/db.js";
import { resetDb } from "./helpers/db.js";
import { registerAndLogin } from "./helpers/auth.js";

// 1x1 transparent PNG
const TEST_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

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

describe("Photos", () => {
  beforeEach(resetDb);
  after(() => db.$disconnect());

  describe("POST /api/photos/:eventId", () => {
    it("rejects an upload with no ticket from a non-organizer", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "pleader1", email: "pleader1@example.com" });
      const event = await createEvent(leaderAgent);

      const { agent: strangerAgent } = await registerAndLogin(app, { username: "pstranger1", email: "pstranger1@example.com" });
      await strangerAgent
        .post(`/api/photos/${event.id}`)
        .attach("photos", TEST_PNG, { filename: "test.png", contentType: "image/png" })
        .expect(401);
    });

    it("lets the organizer upload without a ticket", async () => {
      const { agent } = await registerAndLogin(app, { username: "pleader2", email: "pleader2@example.com" });
      const event = await createEvent(agent);

      const res = await agent
        .post(`/api/photos/${event.id}`)
        .attach("photos", TEST_PNG, { filename: "test.png", contentType: "image/png" })
        .expect(200);
      assert.equal(res.body.length, 1);
      assert.equal(res.body[0].ticketId, null);
    });

    it("lets a ticket holder upload with a valid ticket for that event", async () => {
      const { agent: leaderAgent } = await registerAndLogin(app, { username: "pleader3", email: "pleader3@example.com" });
      const event = await createEvent(leaderAgent);
      const ticket = await leaderAgent.post("/api/tickets").send({ eventId: event.id }).expect(201).then((r) => r.body);

      const { agent: attendeeAgent } = await registerAndLogin(app, { username: "pattendee3", email: "pattendee3@example.com" });
      const res = await attendeeAgent
        .post(`/api/photos/${event.id}?ticketId=${ticket.id}`)
        .attach("photos", TEST_PNG, { filename: "test.png", contentType: "image/png" })
        .expect(200);
      assert.equal(res.body[0].ticketId, ticket.id);
    });

    it("rejects a ticket that belongs to a different event", async () => {
      const { agent: leaderAAgent } = await registerAndLogin(app, { username: "pleader4a", email: "pleader4a@example.com" });
      const eventA = await createEvent(leaderAAgent);
      const ticketA = await leaderAAgent.post("/api/tickets").send({ eventId: eventA.id }).expect(201).then((r) => r.body);

      const { agent: leaderBAgent } = await registerAndLogin(app, { username: "pleader4b", email: "pleader4b@example.com" });
      const eventB = await createEvent(leaderBAgent);

      await leaderBAgent
        .post(`/api/photos/${eventB.id}?ticketId=${ticketA.id}`)
        .attach("photos", TEST_PNG, { filename: "test.png", contentType: "image/png" })
        .expect(400);
    });
  });
});
