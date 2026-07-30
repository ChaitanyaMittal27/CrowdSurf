/**
 * Helper functions for generating Refresh tokens
 * to use with JWT Auth
 * 
 * Created by @aubinspitzer for branch aubin-jwt-auth
 */

// Referencing: https://lucia-auth.com/sessions/basic (this site was taken down this week :(( )
export function generateSecureRandomString() {
  // Human readable alphabet (a-z, 0-9 without l, o, 0, 1 to avoid confusion)
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";

  // Generate 24 bytes = 192 bits of entropy.
  // We're only going to use 5 bits per byte so the total entropy will be 192 * 5 / 8 = 120 bits
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);

  let id = "";
  for (let i = 0; i < bytes.length; i++) {
    // >> 3 "removes" the right-most 3 bits of the byte
    id += alphabet[bytes[i]! >> 3];
  }
  return id;
}

export async function hashSecret(
  secret: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const secretBytes = Uint8Array.from(secret);

  //Hash the secret bytes with SHA-256 (okay bc the secret is already random enough)
  const secretHash = await crypto.subtle.digest("SHA-256", secretBytes);

  //return Buffer.from(secretHash);
  return new Uint8Array(secretHash);
}
