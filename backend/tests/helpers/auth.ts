import request from "supertest";
import type { Server } from "node:http";

let counter = 0;

export async function registerAndLogin(app: Server, overrides: Record<string, unknown> = {}) {
  counter += 1;
  const registration = {
    name: "Test User",
    username: `testuser${counter}`,
    email: `testuser${counter}@example.com`,
    password: "password123",
    ...overrides,
  };

  const agent = request.agent(app);
  const res = await agent.post("/api/auth/register").send(registration).expect(201);

  return { agent, user: res.body.data.user as { id: string; username: string } };
}
