import express from "express";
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
  (req, res) => {
    const user = req.user!;

    res.status(200).json({
      user: {
        id: user.sub,
        username: user.username,
        email: user.email,
        name: user.displayName,
        role: user.role,
        isVerifiedOrganization: user.isVerifiedOrganization,
      },
    });
  },
);

export default router;
