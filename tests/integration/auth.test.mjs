import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { afterEach, before, beforeEach, describe, it } from "node:test";
import { createClient } from "@libsql/client";
import { createUserStore, isAdminEmail } from "../../src/modules/auth/auth.repository.mjs";
import { hashPassword } from "../../src/modules/auth/password.mjs";
import { createSessionToken, sessionMatchesUser, SESSION_DURATION_SECONDS, verifySessionToken } from "../../src/modules/auth/tokens.mjs";

const password = "Uma frase longa para o painel!";
let passwordHash;
before(async () => {
  process.env.AUTH_SESSION_SECRET = randomBytes(32).toString("base64url");
  process.env.ADMIN_EMAILS = "  Admin@Example.Com , second@example.com  ";
  passwordHash = await hashPassword(password);
});

describe("authentication using the existing usuarios table", () => {
  let db;
  let store;
  let admin;
  beforeEach(async () => {
    db = createClient({ url: "file::memory:" });
    store = createUserStore(db);
    await db.execute(await readFile(new URL("../fixtures/usuarios.sql", import.meta.url), "utf8"));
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
