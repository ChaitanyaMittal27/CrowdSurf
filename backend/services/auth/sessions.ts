/**
 * For creating long-lived session/refresh tokens,
 * and using a refresh token to issue a new JWT.
 *
 * Created by @aubinspitzer on branch aubin-jwt-auth
 */
import type { SessionWithToken } from "../../types/Session.type.js";
import { generateSecureRandomString, hashSecret } from "./secrets.js";
import { db } from "../../services/db.js";
import { type User } from "../../app/generated/prisma/client.js";
import jwt from "./jwt.js";

//How long a session / refresh token should be valid (in seconds)
export const SESSION_TTL = process.env.SESSION_TTL
  ? parseInt(process.env.SESSION_TTL)
  : 7 * 24 * 60 * 60; //default 7 days

/**
 * Create a refresh token for a user in the DB
 * Save a hash of the token to DB, to verify later
 * when issuing a new JWT.
 *
 * @param userID id of user being authenticated
 * @returns a Session Token (refresh token) string
 */
async function createSession(user: Pick<User, "id">): Promise<string> {
  const now = new Date();

  const id: string = crypto.randomUUID();
  const secret: string = generateSecureRandomString();

  // stored server-side for verification later
  const secretHash: Uint8Array<ArrayBuffer> = await hashSecret(secret);

  // sent to client in HttpOnly cookie
  const token = `${id}.${secret}`;

  const session: SessionWithToken = {
    id: id,
    userID: user.id,
    secretHash: secretHash,
    token: token,
    createdAt: now,
  };

  //insert session (refresh token) into DB
  await db.session.create({
    data: {
      id: session.id,
      userId: session.userID,
      secretHash: session.secretHash,
      createdAt: session.createdAt,
    },
  });

  return session.token;
}

/**
 * Takes in a user's refreshToken string, validates it, and returns a fresh JWT
 * based on that user's current state in the database.
 *
 * @param refreshToken token string from client's refresh token cookie
 * (ex. __Host_refresh-token=<id>.<secret>)
 * @returns new JWT access token string
 * (ex. <header>.<payload>.<signature>)
 */
async function refreshJWT(refreshToken: string): Promise<string> {
  // refreshToken arrives in form: "<tokenID>.<secret>"
  const [id, secret] = refreshToken.split(".");

  if (!id || !secret) throw new Error("Invalid refresh token format.");

  const session = await db.session.findUniqueOrThrow({
    where: {
      id: id,
    },
  });

  //validate secret provided by the client
  const hash1 = Buffer.from(session.secretHash);
  const hash2 = Buffer.from(await hashSecret(secret));

  if (!hash1.equals(hash2)) {
    throw new Error("Refresh secret invalid.");
  }

  //refresh token is verified, issue a new JWT
  const user: User = await db.user.findUniqueOrThrow({
    where: {
      id: session.userId,
    },
  });

  //issue new JWT for the user based on current DB state
  return jwt.issue(user);
}

const helpers = {
  create: createSession,
  refreshJWT: refreshJWT,
};

export default helpers;
