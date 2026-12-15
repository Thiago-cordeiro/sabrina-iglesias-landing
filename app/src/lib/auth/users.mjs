import { normalizeEmail } from "./password.mjs";

export function isAdminEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  return (process.env.ADMIN_EMAILS ?? "").split(",").some((entry) => {
    const allowed = normalizeEmail(entry);
    return allowed !== "" && allowed === normalizedEmail;
  });
}

/** @param {import('@libsql/client').Client} db */
export function createUserStore(db) {
  async function findUser(sql, value) {
    const { rows: [row] } = await db.execute({ sql, args: [value] });
    if (!row) return null;
    return { id: String(row.id), email: String(row.email), passwordHash: String(row.senha_hash) };
  }

  const selectUser = "SELECT CAST(id AS TEXT) AS id, email, senha_hash FROM usuarios";

  return {
    findByEmail: (email) => findUser(`${selectUser} WHERE email = ?`, email),
    findById: (id) => findUser(`${selectUser} WHERE id = ?`, id),

    async create(email, passwordHash) {
      await db.execute({
        sql: "INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)",
        args: [email, passwordHash],
      });
    },

    async resetPassword(id, passwordHash) {
      const result = await db.execute({
        sql: "UPDATE usuarios SET senha_hash = ? WHERE id = ?",
        args: [passwordHash, id],
      });
      return result.rowsAffected === 1;
    },
  };
}
