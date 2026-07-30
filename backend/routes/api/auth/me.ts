import express from "express";
import cookieParser from "cookie-parser";
import authCookies from "../../../services/auth/cookies.js";
const router = express.Router();

router.use(cookieParser());

router.get("/me", (req, res) => {
  const jwt = authCookies.getJWT(req);

  if (!jwt) return res.status(401).json({ err: "401 Unauthorized" });

  res.status(200).json(jwt);
});

export default router;
