import "dotenv/config";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";

describe("Auth", () => {
    it("/api/auth/login should login a user and provide them with a session token", () => {
        const res = request(app).post("/api/auth/login").send({
            identifier: "",
            password: ""
        }).expect(200);

        assert.ok(res);
        const data = res.toJSON().data as { token: string, user: Object };
        assert.ok(data.token)
        assert.ok(data.user);
    })
})