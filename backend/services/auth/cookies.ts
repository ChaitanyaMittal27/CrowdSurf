import type { Request, Response } from "express";
import { JWT_TTL, Payload } from "./jwt.js";
import { SESSION_TTL } from "./sessions.js";
import jwt from "./jwt.js";
import { isDev } from "../../server.js";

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
      domain: isDev ? undefined : ROOT_DOMAIN,
      secure: isDev ? false : true,
      maxAge: JWT_TTL * 1000,
    });
  },
  setRefresh: async (res: Response, token: string) => {
    res.cookie(REFRESH_COOKIE_PREFIX, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/api/auth/refresh", //cookie will only be sent on req to this endpoint
      secure: isDev ? false : true,
      maxAge: SESSION_TTL * 1000,
    });
  },
  getJWT: (req: Request): Payload | null => {
    try {
      const token = req.cookies[`${JWT_COOKIE_PREFIX}`];
      if (!token) return null;

      return jwt.verify(token) || null;
    } catch (e) {
      console.log(e);
      return null;
    }
  },
  getRefresh: (req: Request): { id: string; secret: string } | null => {
    const token = req.cookies[`${REFRESH_COOKIE_PREFIX}`];
    if (!token) return null;

    const [id, secret] = token.split(".");
    if (!id || !secret) return null;

    return {
      id: id,
      secret: secret,
    };
  },
};

export default helpers;
