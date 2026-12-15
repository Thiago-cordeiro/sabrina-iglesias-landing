import { createClient } from "@libsql/client";

// Shared by server-only application code and trusted maintenance commands.
export function createDatabaseClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url) throw new Error("Configure TURSO_DATABASE_URL no ambiente do servidor.");
  const local = url.startsWith("file:");
  if (!local && (!authToken || !/^(libsql|https):\/\//.test(url))) {
    throw new Error("Configure uma URL segura e TURSO_AUTH_TOKEN para acessar o Turso.");
  }
  if (local && process.env.NODE_ENV === "production") {
    throw new Error("O ambiente de produção deve usar o banco remoto do Turso.");
  }
  return createClient({ url, authToken });
}
