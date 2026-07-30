import type { NextFunction, Request, Response } from "express";
import authCookies from "./cookies.js";
import jwt from "./jwt.js";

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
