import express, { type Request, type Response } from "express";
import authCookies from "../../../services/auth/cookies.js";
import jwt from "../../../services/auth/jwt.js";
import { roleGuard } from "../../../services/auth/middleware.js";
const router = express.Router();

/**
 * @openapi
 *   /me:
 *     get:
 *       summary: Returns the authenticated user's session data.
 *       responses:
 *         200:
 *           description: "returns the verified JWT payload for the current user"
 *         401:
 *           description: "missing or invalid JWT"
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
