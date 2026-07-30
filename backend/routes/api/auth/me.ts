import express from "express";
const router = express.Router();

router.get("/me", (req, res) => {
  res.status(200).end();
});

export default router;
