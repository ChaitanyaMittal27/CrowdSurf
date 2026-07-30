import express, { type Request, type Response } from "express";
import authCookies from "../../../services/auth/cookies.js";
import jwt from "../../../services/auth/jwt.js";
import { roleGuard } from "../../../services/auth/middleware.js";
const router = express.Router();

/**
 * This is an example route to demonstrate manual JWT authentication and authorization.
 *
 * Note: the "roleGuard" middleware that accepts a number of role arguments,
 * If the req.user's role does not match any of these they will be denied.
 */
router.get(
  "/me",
  roleGuard("ADMIN", "USER", "ORGANIZER", "NONE"),
  (req: Request, res: Response) => {
    //Check that the JWT cookie exists
    const token = authCookies.getJWT(req);
    if (!token) return res.status(401).json({ err: "401 Unauthorized" });

    //Check that the JWT is valid (if so returns JWT payload with user data)
    const payload = jwt.verify(token);
    if (!payload) return res.status(401).json({ err: "401 Unauthorized" });

    //Send payload data to a fully verified client
    res.status(200).json({ data: req.user });
  },
);

export default router;
