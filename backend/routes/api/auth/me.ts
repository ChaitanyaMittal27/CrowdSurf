import express, { type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import authCookies from "../../../services/auth/cookies.js";
import jwt from "../../../services/auth/jwt.js";
const router = express.Router();

router.use(cookieParser());

router.get("/me", (req: Request, res: Response) => {
  const token = authCookies.getJWT(req);
  if (!token) return res.status(401).json({ err: "401 Unauthorized" });

  const payload = jwt.verify(token);
  if (!payload) return res.status(401).json({ err: "401 Unauthorized" });

  const validRoles = ["USER", "ADMIN", "ORGANIZER"];

  if (!validRoles.includes(payload.role))
    return res.status(403).json({ err: "403 Forbidden" });

  res.status(200).json({ data: jwt });
});

export default router;
