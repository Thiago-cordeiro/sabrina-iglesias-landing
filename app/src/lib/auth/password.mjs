import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
// OWASP's scrypt configuration: 32 MiB per derivation, three passes.
const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const dummyHash = `scrypt$32768$8$3$${"00".repeat(16)}$${"00".repeat(64)}`;
const hashPattern = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

export function isValidEmail(email) {
  return typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 15 && password.length <= 128;
}

export async function hashPassword(password) {
  if (!isValidPassword(password)) throw new Error("A senha deve ter entre 15 e 128 caracteres.");
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, 64, parameters);
  return `scrypt$32768$8$3$${salt}$${key.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || password.length === 0 || password.length > 128) return false;
  const match = hashPattern.exec(typeof storedHash === "string" ? storedHash : "");
  // Missing/disabled accounts still perform the same expensive derivation.
  const [, salt, expected] = match ?? hashPattern.exec(dummyHash);
  const actual = await deriveKey(password, salt, 64, parameters);
  return timingSafeEqual(actual, Buffer.from(expected, "hex")) && match !== null;
}
