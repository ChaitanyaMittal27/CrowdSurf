/**
 * For loading the key pair from the keys directory
 * for signing/verifying JWTs
 *
 * Created by @aubinspitzer for branch aubin-jwt-auth
 */
import "dotenv/config";
import crypto from "node:crypto";
import fs from "fs/promises";

const privkeyPath = process.env.PRIVKEY_PATH || "keys/privkey.pem";
const pubkeyPath = process.env.PUBKEY_PATH || "keys/pubkey.pem";

const privateKey: crypto.KeyObject = await loadPrivateKey();
const publicKey: crypto.KeyObject = await loadPublicKey();

const helpers = {
  getPrivKey: () => {
    return privateKey;
  },
  getPubKey: () => {
    return publicKey;
  },
};

async function loadPrivateKey(): Promise<crypto.KeyObject> {
  try {
    const pem = await fs.readFile(privkeyPath);
    return crypto.createPrivateKey(pem);
    //return await crypto.subtle.importKey("pkcs8", privateKeyFile, { name: "Ed25519" }, false, ["sign"]);
  } catch (err) {
    console.log(
      `Failed to load private key file from "${privkeyPath}". Does it exist?`,
    );
    process.exit();
  }
}

async function loadPublicKey(): Promise<crypto.KeyObject> {
  try {
    const pem = await fs.readFile(pubkeyPath);
    return crypto.createPublicKey(pem);
    // return await crypto.subtle.importKey("raw", publicKeyFile, { name: "Ed25519" }, true, ["verify"]);
  } catch (err) {
    console.log(
      `Failed to load public key file from ${pubkeyPath}. Does it exist?`,
    );
    process.exit();
  }
}

export default helpers;
