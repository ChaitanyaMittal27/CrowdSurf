import * as http from "http";
import type { Payload } from "../services/auth/jwt.ts";

declare module "http" {
  interface IncomingMessage {
    user?: Payload;
  }
}
