import type { Response } from "express";
import { JWT_TTL } from "./jwt.js";
import { SESSION_TTL } from "./sessions.js";

const JWT_COOKIE_PREFIX = process.env.JWT_COOKIE_PREFIX || "auth-token";
const REFRESH_COOKIE_PREFIX =
  process.env.REFRESH_COOKIE_PREFIX || "__Host_refresh-token";
const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "localhost";

const helpers = {
  setJWT: async (res: Response, token: string) => {
    res.cookie(JWT_COOKIE_PREFIX, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      domain: ROOT_DOMAIN,
      secure: true,
      maxAge: JWT_TTL * 1000,
    });
  },
  setRefresh: async (res: Response, token: string) => {
    res.cookie(REFRESH_COOKIE_PREFIX, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/api/auth/refresh", //cookie will only be sent on req to this endpoint
      secure: true,
      maxAge: SESSION_TTL * 1000,
    });
  },
};

export default helpers;
