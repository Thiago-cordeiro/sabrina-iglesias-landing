import "server-only";
import { createDatabaseClient } from "./database.mjs";

let client: ReturnType<typeof createDatabaseClient> | undefined;

export function getDb() {
  // Do not require credentials or open connections during static builds.
  client ??= createDatabaseClient();
  return client;
}
