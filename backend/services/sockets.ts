import type {
  IncomingMessage,
  OutgoingMessage,
  ServerResponse,
} from "node:http";
import jwt from "./auth/jwt.js";
import * as cookie from "cookie";
import { JWT_COOKIE_PREFIX } from "./auth/cookies.js";
import { Server, type ExtendedError } from "socket.io";
import { getHttpServer } from "../app.js";

type ExtendedIncomingMsg = IncomingMessage & {
  _query: any;
};

let io: Server | undefined;

export const socketInit = (corsOpts: {
  credentials: boolean;
  origin: string;
}) => {
  io = new Server(getHttpServer(), {
    cors: corsOpts,
  });

  console.log("Init socket.io");

  io.engine.use(
    (
      req: ExtendedIncomingMsg,
      res: {},
      next: (err?: ExtendedError) => void,
    ) => {
      const isHandshake = req._query.sid === undefined;
      if (!isHandshake) {
        return next();
      }

      const rawCookies = req.headers.cookie;

      if (!rawCookies) {
        return next();
      }

      const parsedCookies = cookie.parseCookie(rawCookies);
      const token = parsedCookies[JWT_COOKIE_PREFIX];

      if (!token) {
        return next();
      }

      const payload = jwt.verify(token);

      if (!payload) return next();

      req.user = payload;

      next();
    },
  );

  io.on("connection", (socket) => {
    const uid = socket.request.user?.sub;
    if (!uid) return console.log("new socket connection from un-authed user");

    console.log(`New socket connection from authed user: ${uid}`);
  });
};

export const getIo = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized!");
  }
  return io;
};
