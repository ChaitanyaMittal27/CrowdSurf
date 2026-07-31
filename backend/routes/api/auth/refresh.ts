import express, { type Request, type Response } from "express";
import authCookies from "../../../services/auth/cookies.js";
import sessions from "../../../services/auth/sessions.js";
const router = express.Router();

/**
 * @openapi
 *   /refresh:
 *     get:
 *       summary: Issues a new JWT access token from a valid refresh token.
 *       responses:
 *         200:
 *           description: "returns { message: 'Success!' } and sets a new JWT cookie"
 *         401:
 *           description: "missing refresh token cookie"
 *         500:
 *           description: "invalid or expired refresh token"
 */
router.get("/refresh", async (req: Request, res: Response) => {
  //Check that the Refresh Token cookie exists
  const refreshToken = authCookies.getRefresh(req);
  if (!refreshToken) return res.status(401).json({ err: "401 Unauthorized" });

  try {
    // validate refresh token and issue new JWT
    const newJWT = await sessions.refreshJWT(refreshToken);
    //Set-Cookie for new JWT
    authCookies.setJWT(res, newJWT);
    res.status(200).json({ message: "Success!" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Uknown error." });
  }
});

export default router;
