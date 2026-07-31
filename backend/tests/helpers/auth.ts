import request from "supertest";
import type { Express } from "express";

let counter = 0;

/**
 * Registers a fresh user and returns a supertest agent that carries the
 * resulting auth cookies on every subsequent request, plus the user payload.
 */
export async function registerAndLogin(app: Express, overrides: Record<string, unknown> = {}) {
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
