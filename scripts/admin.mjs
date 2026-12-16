import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createDatabaseClient } from "../src/lib/database.mjs";
import { createUserStore, isAdminEmail } from "../src/modules/auth/auth.repository.mjs";
import { hashPassword, isValidEmail, isValidPassword, normalizeEmail } from "../src/modules/auth/password.mjs";
import { loadEnvironment } from "./environment.mjs";

function readPassword(prompt) {
  if (!stdin.isTTY) throw new Error("Execute em um terminal interativo. A senha não pode ser passada por argumento ou arquivo.");
  stdout.write(prompt);
  emitKeypressEvents(stdin);
  const wasRaw = Boolean(stdin.isRaw);
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise((resolve, reject) => {
    let value = "";
    function finish() {
      stdin.removeListener("keypress", onKey);
      stdin.setRawMode(wasRaw);
      stdin.pause();
      stdout.write("\n");
    }
    function onKey(text, key = {}) {
      if (key.ctrl && key.name === "c") { finish(); reject(new Error("Operação cancelada.")); return; }
      if (key.name === "return" || key.name === "enter") { finish(); resolve(value); return; }
      if (key.name === "backspace") { value = Array.from(value).slice(0, -1).join(""); return; }
      if (!key.ctrl && !key.meta && text && !/[\x00-\x1f\x7f]/.test(text)) value += text;
    }
    stdin.on("keypress", onKey);
  });
}

loadEnvironment();
let db;
try {
  const [command, emailArgument, ...extraArguments] = process.argv.slice(2);
  if (!["create", "reset-password"].includes(command) || extraArguments.length) {
    throw new Error("Use admin:create ou admin:reset-password com o e-mail. A senha é solicitada no terminal.");
  }
  let email = emailArgument;
  if (!email) {
    const terminal = createInterface({ input: stdin, output: stdout });
    try { email = await terminal.question("E-mail do administrador: "); } finally { terminal.close(); }
  }
  email = normalizeEmail(email);
  if (!isValidEmail(email)) throw new Error("Informe um e-mail válido.");
  if (!isAdminEmail(email)) throw new Error("Inclua o e-mail em ADMIN_EMAILS antes de configurar a conta.");
  db = createDatabaseClient();
  const store = createUserStore(db);
  let existing;
  try { existing = await store.findByEmail(email); } catch {
    throw new Error("Não foi possível acessar usuarios. Verifique as credenciais do Turso e a tabela no banco configurado.");
  }
  if (command === "create" && existing) throw new Error("Este e-mail já existe. Use admin:reset-password se precisar definir uma nova senha.");
  if (command === "reset-password" && !existing) throw new Error("Administrador não encontrado.");
  const password = await readPassword("Senha (15–128 caracteres, entrada oculta): ");
  if (!isValidPassword(password)) throw new Error("A senha deve ter entre 15 e 128 caracteres.");
  const confirmation = await readPassword("Confirme a senha (entrada oculta): ");
  if (password !== confirmation) throw new Error("As senhas não coincidem.");
  const passwordHash = await hashPassword(password);
  try {
    if (command === "create") await store.create(email, passwordHash);
    else if (!(await store.resetPassword(existing.id, passwordHash))) throw new Error();
  } catch {
    throw new Error("Não foi possível salvar o administrador. Verifique a conexão e a permissão de escrita no Turso.");
  }
  if (command === "reset-password") console.log("Senha redefinida. Todas as sessões deste administrador foram revogadas.");
  else console.log("Acesso administrativo configurado. Entre em /admin/login.");
} catch (error) {
  // Only our explicit, sanitized messages are displayed; never dump libsql errors.
  console.error(error.message);
  process.exitCode = 1;
} finally {
  db?.close();
}
