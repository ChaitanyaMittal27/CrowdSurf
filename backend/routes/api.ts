import express from "express";
import users from "./api/users.js";
import photos from "./api/photos.js";


const router = express.Router();

router.use("/users", users);
router.use("/photos", photos);

export default router;
