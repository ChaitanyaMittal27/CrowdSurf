/**
 * For generating consistent JWT Payloads
 * with the necessary info.
 * 
 * Created by @aubinspitzer for branch aubin-jwt-auth
 */

import "dotenv/config";
import type { User } from "../../app/generated/prisma/client.js";
import jwt from "jsonwebtoken";
import keys from "./keys.js";

//How long JSON Web Tokens should be valid for, in seconds
export const JWT_TTL = process.env.JWT_TTL
  ? parseInt(process.env.JWT_TTL)
  : 600;

/**
 * JSON Web Token Payload
 *
 * Takes in a User object, standardizes the needed info for our JWT implementation
 * and adds claims for issue time and expiry time (iat, exp)
 */
export class Payload {
  sub: string;
  email: string;
  username: string;
  displayName: string;
  role: User["role"];
  isVerifiedOrganization: boolean;
  iat: number;
  exp: number;

  constructor(user: Omit<User, "passwordHash">) {
    const issuedAt = Math.floor(Date.now() / 1000);

    this.sub = user.id;
    this.username = user.username;
    this.email = user.email;
    this.displayName =
      user.displayName ||
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.username;
    this.role = user.role;
    this.isVerifiedOrganization = user.isVerifiedOrganization;
    this.iat = issuedAt;
    this.exp = issuedAt + JWT_TTL;
  }
}

const helpers = {
  /**
   * Issues a fresh JWT from a given User object
   *
   * @param user User object
   * @returns JWT as string ex. <header>.<payload>.<signature>
   */
  issue: (user: Omit<User, "passwordHash">): string => {
    const JWTpayload = new Payload(user);
    return jwt.sign({ ...JWTpayload }, keys.getPrivKey(), {
      algorithm: "ES256",
    });
  },
  verify: (token: string): Payload => {
    return jwt.verify(token, keys.getPubKey(), {
      algorithms: ["ES256"],
    }) as Payload;
  },
};

export default helpers;
