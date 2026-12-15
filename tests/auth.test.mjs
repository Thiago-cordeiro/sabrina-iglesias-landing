import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { afterEach, before, beforeEach, describe, it } from "node:test";
import { createClient } from "@libsql/client";
import { hashPassword, isValidEmail, isValidPassword, normalizeEmail, verifyPassword } from "../app/src/lib/auth/password.mjs";
import { createUserStore, isAdminEmail } from "../app/src/lib/auth/users.mjs";
import { createSessionToken, sessionMatchesUser, SESSION_DURATION_SECONDS, verifySessionToken } from "../app/src/lib/auth/tokens.mjs";
import { createLoginLimiter } from "../app/src/lib/auth/login-limit.mjs";

const password = "Uma frase longa para o painel!";
let passwordHash;
before(async () => {
  process.env.AUTH_SESSION_SECRET = randomBytes(32).toString("base64url");
  process.env.ADMIN_EMAILS = "  Admin@Example.Com , second@example.com  ";
  passwordHash = await hashPassword(password);
});

describe("password security", () => {
  it("uses a random salt and verifies without trimming or truncation", async () => {
    const otherHash = await hashPassword(password);
    assert.notEqual(passwordHash, otherHash);
    assert.ok(!passwordHash.includes(password));
    assert.equal(await verifyPassword(password, passwordHash), true);
    assert.equal(await verifyPassword(`${password} `, passwordHash), false);
    assert.equal(await verifyPassword("Senha incorreta para este painel!", passwordHash), false);
  });

  it("rejects missing, malformed and attacker-selected cost parameters", async () => {
    for (const hash of [null, "plaintext", passwordHash.replace("32768", "2147483648")]) {
      assert.equal(await verifyPassword(password, hash), false);
    }
    assert.equal(await verifyPassword("a".repeat(129), passwordHash), false);
    await assert.rejects(hashPassword("curta"));
    assert.equal(isValidPassword("a".repeat(15)), true);
    assert.equal(isValidPassword("a".repeat(128)), true);
    assert.equal(isValidPassword("a".repeat(129)), false);
  });

  it("normalizes email and validates it before database access", () => {
    assert.equal(normalizeEmail("  ADMIN@EXAMPLE.COM "), "admin@example.com");
    for (const email of ["sem-arroba", "a@b", "a b@example.com", "a".repeat(255) + "@example.com"]) {
      assert.equal(isValidEmail(email), false);
    }
    assert.equal(isValidEmail("admin@example.com"), true);
  });
});

describe("authentication using the existing usuarios table", () => {
  let db;
  let store;
  let admin;
  beforeEach(async () => {
    db = createClient({ url: "file::memory:" });
    store = createUserStore(db);
    await db.execute(await readFile(new URL("./fixtures/usuarios.sql", import.meta.url), "utf8"));
    await store.create("admin@example.com", passwordHash);
    admin = await store.findByEmail("Admin@Example.com");
  });
  afterEach(() => db.close());

  it("stores only hashes in usuarios and checks the server-side administrator list", async () => {
    assert.equal(admin.passwordHash, passwordHash);
    assert.deepEqual(await store.findById(admin.id), admin);
    await assert.rejects(store.create("ADMIN@example.com", passwordHash));
    assert.equal(await store.findByEmail("unknown@example.com"), null);
    assert.equal(isAdminEmail(admin.email), true);
    assert.equal(isAdminEmail("second@example.com"), true);
    assert.equal(isAdminEmail("guest@example.com"), false);
  });

  it("signs a fresh token without exposing the email or hash and rejects tampering and expiry", () => {
    const now = 1000;
    const { token, expiresAt } = createSessionToken(admin, now);
    assert.notEqual(token, createSessionToken(admin, now).token);
    assert.ok(!token.includes(admin.email) && !token.includes(admin.passwordHash));
    const session = verifySessionToken(token, now);
    assert.equal(session.userId, admin.id);
    assert.equal(sessionMatchesUser(session, admin), true);
    for (const forged of [undefined, "", "true", token.replace(`.${admin.id}.`, ".99."), `${token.slice(0, -1)}!`]) {
      assert.equal(verifySessionToken(forged, now), null);
    }
    assert.equal(expiresAt, now + SESSION_DURATION_SECONDS);
    assert.equal(verifySessionToken(token, expiresAt), null);
  });

  it("rejects previously issued sessions after changing the password hash in usuarios", async () => {
    const { token } = createSessionToken(admin);
    const session = verifySessionToken(token);
    const newHash = await hashPassword("Outra senha longa para o painel!");
    assert.equal(await store.resetPassword(admin.id, newHash), true);
    const updated = await store.findById(admin.id);
    assert.equal(updated.passwordHash, newHash);
    assert.equal(sessionMatchesUser(session, updated), false);
    assert.equal(await store.resetPassword("999", newHash), false);
  });
});

it("limits each email and the whole process within a 15-minute window", () => {
  const allow = createLoginLimiter();
  const email = "admin@example.com";
  for (let attempt = 0; attempt < 5; attempt++) assert.equal(allow(email, 1000), true);
  assert.equal(allow(email, 1001), false);
  for (let attempt = 0; attempt < 94; attempt++) {
    assert.equal(allow(`user${attempt}@example.com`, 1001), true);
  }
  assert.equal(allow("another@example.com", 1001), false);
  assert.equal(allow(email, 901_000), true);
});
