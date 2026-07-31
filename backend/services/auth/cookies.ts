/**
 * Easy getters and setters for the JWT and Refresh token cookies
 *
 * Please do not change the res.cookie options, they are important for security
 *
 * Created by @aubinspitzer for branch aubin-jwt-auth
 */

import type { Request, Response } from "express";
import { JWT_TTL, Payload } from "./jwt.js";
import { SESSION_TTL } from "./sessions.js";
import jwt from "./jwt.js";
import { isDev } from "../../app.js";

export const JWT_COOKIE_PREFIX = process.env.JWT_COOKIE_PREFIX || "auth-token";
export const REFRESH_COOKIE_PREFIX =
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
  clear: (res: Response) => {
    res.clearCookie(JWT_COOKIE_PREFIX, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      domain: isDev ? undefined : ROOT_DOMAIN,
      secure: isDev ? false : true,
    });
    res.clearCookie(REFRESH_COOKIE_PREFIX, {
      httpOnly: true,
      sameSite: "strict",
      path: "/api/auth/refresh",
      secure: isDev ? false : true,
    });
  },
  /**
   * Returns the JWT string from Request Cookie
   *
   * @param req Express Request Object
   * @returns JWT string ex. <header>.<payload>.<signature>
   */
  getJWT: (req: Request): string | undefined => {
    const token = req.cookies[`${JWT_COOKIE_PREFIX}`];
    if (token) return token;
  },
  /**
   * Returns the Refresh Token string from Request Cookie
   *
   * @param req Express Request Object
   * @returns Refresh Token string ex. <id>.<secret>
   */
  getRefresh: (req: Request): string | undefined => {
    const token: string = req.cookies[`${REFRESH_COOKIE_PREFIX}`];
    if (!token) return undefined;

    const [id, secret] = token.split(".");
    if (!id || !secret) return undefined;

    return token;
  },
};

export default helpers;
