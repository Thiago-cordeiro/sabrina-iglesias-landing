import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const projectRoot = fileURLToPath(new URL("../", import.meta.url));

export function loadEnvironment() {
  const mode = process.env.NODE_ENV ?? "development";
  // Match Next's file precedence; existing process variables always win.
  for (const name of [`.env.${mode}.local`, ".env.local", `.env.${mode}`, ".env"]) {
    const path = resolve(projectRoot, name);
    if (existsSync(path)) process.loadEnvFile(path);
  }
}
