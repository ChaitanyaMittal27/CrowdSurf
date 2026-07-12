import express from "express";
import users from "./api/users.js";
import events from "./api/events.js";

const router = express.Router();

router.use("/users", users);
router.use("/events", events);

export default router;
