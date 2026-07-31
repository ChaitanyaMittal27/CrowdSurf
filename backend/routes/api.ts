import express from "express";
import auth from "./api/auth.js";
import users from "./api/users.js";
import photos from "./api/photos.js";
import tickets from "./api/tickets.js";
import events from "./api/events.js";
import admin from "./api/admin.js";
import likes from "./api/likes.js";
import guesses from "./api/guesses.js";

const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "localhost";

const router = express.Router();

/**
 * @openapi
 *    /health:
 *        get:
 *            summary: Check that the API is online.
 *            responses:
 *               200:
 *                   description: "returns { status: 'ok' }"
 */
router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", auth);
router.use("/users", users);
router.use("/photos", photos);
router.use("/tickets", tickets);
router.use("/events", events);
router.use("/admin", admin);
router.use("/likes", likes);
router.use("/guesses", guesses);

export default router;
