import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { createLoginLimiter } from "../../src/modules/auth/login-limit.mjs";
import { hashPassword, isValidEmail, isValidPassword, normalizeEmail, verifyPassword } from "../../src/modules/auth/password.mjs";

describe("password security", () => {
  const password = "Uma frase longa para o painel!";
  let passwordHash;
  before(async () => {
    passwordHash = await hashPassword(password);
  });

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
