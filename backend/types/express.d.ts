import { type Request } from "express";
import type { Payload } from "../services/auth/jwt.ts";

declare global {
  namespace Express {
    interface Request {
      user?: Payload;
    }
  }
}
