import express, { type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import authCookies from "../../../services/auth/cookies.js";
import jwt from "../../../services/auth/jwt.js";
const router = express.Router();

router.use(cookieParser());

/**
 * This is an example route to demonstrate manual JWT authentication and authorization.
 */
router.get("/me", (req: Request, res: Response) => {
  //Check that the JWT cookie exists
  const token = authCookies.getJWT(req);
  if (!token) return res.status(401).json({ err: "401 Unauthorized" });

  //Check that the JWT is valid (if so returns JWT payload with user data)
  const payload = jwt.verify(token);
  if (!payload) return res.status(401).json({ err: "401 Unauthorized" });

  //Check that the user's role is permitted to access this route
  const validRoles = ["USER", "ADMIN", "ORGANIZER"];
  if (!validRoles.includes(payload.role))
    return res.status(403).json({ err: "403 Forbidden" });

  //Send payload data to a fully verified client
  res.status(200).json({ data: jwt });
});

export default router;
