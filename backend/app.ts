import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import "dotenv/config";
import cors from "cors";
import { db } from "./services/db.js";
import apiRouter from "./routes/api.js";
import swaggerUI from "swagger-ui-express";
import spec from "./scripts/export-openapi.js";
import { withJWT } from "./services/auth/middleware.js";
import cookieParser from "cookie-parser";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { socketInit } from "./services/sockets.js";

const ENV = process.env.ENVIRONMENT || "prod";
export const isDev = ENV == "dev" || ENV == "development" ? true : false;
const FRONTEND_DEV_ORIGIN =
  process.env.FRONTEND_DEV_ORIGIN || "http://localhost:5173";

export const corsOpts = {
  credentials: true,
  origin: FRONTEND_DEV_ORIGIN,
};

const app = express();

if (isDev) {
  console.log("Enabling CORS (w/ credentials) for: " + FRONTEND_DEV_ORIGIN);
  app.use(cors(corsOpts));
}

const httpServer = createServer(app); //for use with socket.io
export const getHttpServer = () => httpServer;
socketInit(corsOpts);

app.use(express.json());
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(spec));
app.use("/api", apiRouter);
app.use(cookieParser());
app.use(express.json());
app.use(withJWT); //Makes the JWT payload (if exists) available as req.user in any route.
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(spec));
app.use("/api", apiRouter);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Route not found" });
});
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

/**
 * Start Server
 */
db.$connect()
  .then(() => console.log("database connected"))
  .catch((err) => {
    console.error("database connection failed", err);
    process.exit(1);
  });

export default httpServer;
