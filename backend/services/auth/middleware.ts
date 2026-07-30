/**
 * Express Middleware to populate req.user with JWT, and a route auth guard.
 * 
 * Created by @aubinspitzer on branch aubin-jwt-auth
 */
import type { NextFunction, Request, Response } from "express";
import authCookies from "./cookies.js";
import jwt from "./jwt.js";
import type { Role } from "../../app/generated/prisma/client.js";

/**
 * Updates the req.user object with the JWT payload when available.
 *
 * @param req
 * @param res
 * @param next
 */
export const withJWT = (req: Request, _res: Response, next: NextFunction) => {
  //Check that the JWT cookie exists
  const token = authCookies.getJWT(req);
  if (!token) return next();

  //Check that the JWT is valid (if so returns JWT payload with user data)
  const payload = jwt.verify(token);
  if (!payload) return next();

  req.user = payload;
  next();
};

export const roleGuard = (...ALLOWED: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    //No JWT user object -> DENY
    if (!req.user) return res.status(401).json({ error: "401 Unauthorized" });

    //User does not have a valid role for this route -> DENY
    if (!ALLOWED.includes(req.user.role))
      return res.status(403).json({
        error: "Your role does not permit you access to this resource.",
      });

    //Otherwise -> ALLOW
    next();
  };
};
