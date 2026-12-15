import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_DURATION_SECONDS = 60 * 60;
export const SESSION_COOKIE_NAME = process.env.NODE_ENV === "production"
  ? "__Host-hofin_admin"
  : "hofin_admin";
export const SESSION_COOKIE_OPTIONS = /** @type {const} */ ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
});

function mac(purpose, value) {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || !/^[A-Za-z0-9_-]{43}$/.test(secret)) {
    throw new Error("Configure AUTH_SESSION_SECRET com 32 bytes aleatórios em base64url.");
  }
  return createHmac("sha256", Buffer.from(secret, "base64url"))
    .update(`hofin-admin:${purpose}:v1\0`)
    .update(value)
    .digest("base64url");
}

function equalMac(left, right) {
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

function credentialTag(user, nonce) {
  return mac("credential", JSON.stringify([user.id, user.email, user.passwordHash, nonce]));
}

export function createSessionToken(user, now = Math.floor(Date.now() / 1000)) {
  const expiresAt = now + SESSION_DURATION_SECONDS;
  const nonce = randomBytes(16).toString("base64url");
  const payload = `v1.${user.id}.${expiresAt}.${nonce}.${credentialTag(user, nonce)}`;
  return { token: `${payload}.${mac("session", payload)}`, expiresAt };
}

export function verifySessionToken(token, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string" || token.length > 150) return null;
  const match = /^(v1\.([1-9]\d{0,18})\.(\d{1,12})\.([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43}))\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return null;
  const [, payload, userId, expiry, nonce, tag, signature] = match;
  const expiresAt = Number(expiry);
  if (expiresAt <= now || !equalMac(signature, mac("session", payload))) return null;
  return { userId, nonce, tag };
}

export function sessionMatchesUser(session, user) {
  return session.userId === user.id && equalMac(session.tag, credentialTag(user, session.nonce));
}
