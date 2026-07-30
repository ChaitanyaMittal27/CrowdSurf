import express from "express";
import auth from "./api/auth.js";
import users from "./api/users.js";
import photos from "./api/photos.js";
import tickets from "./api/tickets.js";
import events from "./api/events.js";

const ROOT_DOMAIN = process.env.ROOT_DOMAIN || "localhost";

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", auth);
router.use("/users", users);
router.use("/photos", photos);
router.use("/tickets", tickets);
router.use("/events", events);

export default router;
