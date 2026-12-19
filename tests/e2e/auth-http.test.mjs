import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { relative, resolve, sep } from "node:path";
import { createServer } from "node:net";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import nextConfig from "../../next.config.ts";
import { projectRoot } from "../../scripts/environment.mjs";
import { createUserStore } from "../../src/modules/auth/auth.repository.mjs";
import { hashPassword } from "../../src/modules/auth/password.mjs";

const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
function actionForm(html) {
  const form = new FormData();
  for (const [input] of html.matchAll(/<input\b[^>]*>/g)) {
    if (!/type="hidden"/.test(input)) continue;
    const name = /\bname="([^"]*)"/.exec(input);
    const value = /\bvalue="([^"]*)"/.exec(input);
    if (name) form.append(decode(name[1]), decode(value?.[1] ?? ""));
  }
  return form;
}

test("HTTP login, protected property management, forged cookies, CSRF and logout", { timeout: 90_000 }, async () => {
  const listener = createServer();
  await new Promise((resolve) => listener.listen(0, "127.0.0.1", resolve));
  const port = listener.address().port;
  await new Promise((resolve) => listener.close(resolve));
  const base = `http://127.0.0.1:${port}`;
  // Dedicated build, configuration and database: preserve the running dev server.
  const databasePath = new URL(`../../.next/auth-smoke-${randomBytes(6).toString("hex")}.db`, import.meta.url);
  const fixtureDir = resolve(projectRoot, ".next", `auth-smoke-app-${randomBytes(6).toString("hex")}`);
  await mkdir(fixtureDir, { recursive: true });
  for (const name of ["src", "public", "package.json", "tsconfig.json"]) {
    await cp(resolve(projectRoot, name), resolve(fixtureDir, name), { recursive: true });
  }
  await writeFile(resolve(fixtureDir, "next.config.mjs"), `export default ${JSON.stringify({ ...nextConfig, turbopack: { ...nextConfig.turbopack, root: projectRoot } })}`);
  const url = `file:${fileURLToPath(databasePath).replaceAll("\\", "/")}`;
  const db = createClient({ url });
  const store = createUserStore(db);
  const email = "http-test@example.invalid";
  const password = randomBytes(24).toString("base64url");
  const regularEmail = "regular@example.invalid";
  await db.execute(await readFile(new URL("../fixtures/usuarios.sql", import.meta.url), "utf8"));
  await db.executeMultiple(await readFile(new URL("../fixtures/imoveis.sql", import.meta.url), "utf8"));
  await db.execute({ sql: "INSERT INTO tipos_imoveis (nome) VALUES (?)", args: ["Sobrado de teste"] });
  const passwordHash = await hashPassword(password);
  await store.create(email, passwordHash);
  await store.create(regularEmail, passwordHash);
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", fixtureDir, "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: "development",
      TURSO_DATABASE_URL: url,
      TURSO_AUTH_TOKEN: "",
      ADMIN_EMAILS: email,
      AUTH_SESSION_SECRET: randomBytes(32).toString("base64url"),
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
  });
  let logs = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (data) => { logs = (logs + data).slice(-12000); });
  async function postLogin(value, origin = base, account = email) {
    const form = actionForm(await (await fetch(`${base}/admin/login`)).text());
    assert.ok([...form.keys()].some((key) => key.startsWith("$ACTION_")));
    form.set("email", account); form.set("password", value);
    return fetch(`${base}/admin/login`, { method: "POST", headers: { origin }, body: form, redirect: "manual" });
  }
  try {
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt++) {
      try {
        const response = await fetch(`${base}/admin/login`, { signal: AbortSignal.timeout(2000) });
        if (response.ok) { await response.text(); ready = true; break; }
      } catch { /* Wait for this isolated server to compile. */ }
      if (child.exitCode !== null) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    assert.ok(ready, `Test server did not start: ${logs}`);
    for (const path of ["/", "/empreendimentos"]) {
      const publicPage = await fetch(`${base}${path}`, { redirect: "manual" });
      assert.equal(publicPage.status, 200);
    }
    const anonymous = await fetch(`${base}/admin/imoveis`, { redirect: "manual" });
    assert.equal(anonymous.status, 303);
    assert.equal(new URL(anonymous.headers.get("location"), base).pathname, "/admin/login");
    assert.match(anonymous.headers.get("cache-control"), /no-store/);
    assert.ok(!(await anonymous.text()).includes("Novo empreendimento"));
    assert.equal((await fetch(`${base}/admin/imoveis`, { headers: { cookie: `hofin_admin=${"a".repeat(43)}` }, redirect: "manual" })).status, 303);
    assert.equal((await fetch(`${base}/api/admin/private`)).status, 401);
    const wrong = await postLogin("incorrect password long enough");
    assert.equal(wrong.status, 200);
    assert.ok((await wrong.text()).includes("E-mail ou senha inválidos."));
    assert.equal(wrong.headers.get("set-cookie"), null);
    const regular = await postLogin(password, base, regularEmail);
    assert.equal(regular.status, 200);
    assert.ok((await regular.text()).includes("E-mail ou senha inválidos."));
    assert.equal(regular.headers.get("set-cookie"), null);
    const csrf = await postLogin(password, "https://attacker.invalid");
    assert.ok(csrf.status >= 400 || (await csrf.text()).includes("Solicitação inválida"));
    assert.equal(csrf.headers.get("set-cookie"), null);
    const success = await postLogin(password);
    assert.equal(success.status, 303);
    assert.equal(new URL(success.headers.get("location"), base).pathname, "/admin/imoveis");
    const setCookie = success.headers.get("set-cookie");
    assert.match(setCookie, /HttpOnly/i); assert.match(setCookie, /SameSite=strict/i); assert.match(setCookie, /Max-Age=3600/i);
    const cookie = setCookie.split(";")[0];
    const dashboard = await fetch(`${base}/admin/imoveis`, { headers: { cookie } });
    const html = await dashboard.text();
    assert.equal(dashboard.status, 200);
    assert.ok(html.includes("Nenhum empreendimento cadastrado"));
    assert.ok(html.includes("Sair do painel"));
    assert.ok(html.includes("/admin/imoveis/novo"));
    assert.equal((await fetch(`${base}/admin/imoveis/novo`, { redirect: "manual" })).status, 303);
    const createPage = await fetch(`${base}/admin/imoveis/novo`, { headers: { cookie } });
    assert.equal(createPage.status, 200);
    const createHtml = await createPage.text();
    assert.ok(createHtml.includes("Sobrado de teste"));
    const cepInput = createHtml.match(/<input\b[^>]*\bid="cep"[^>]*>/)?.[0];
    assert.ok(cepInput);
    assert.ok(!cepInput.includes('name="cep"'));

    const property = {
      tipo_id: "1", nome: "Casa'); DROP TABLE imoveis; --", descricao: "Descrição de teste",
      cidade: "São Paulo", bairro: "Centro", rua: "Rua das Flores", numero: "S/N",
      metros_quadrados: "125.50", vagas_garagem: "0", quartos: "3", banheiros: "2",
      andar: "", pavimentos: "2", tem_piscina: "1", permite_animais: "1", valor: "123456.78", ativo: "1",
    };
    async function postProperty(overrides = {}, session = cookie, origin = base) {
      const body = new FormData();
      for (const [key, value] of Object.entries({ ...property, ...overrides })) body.set(key, value);
      return fetch(`${base}/api/admin/imoveis`, { method: "POST", headers: { cookie: session, origin }, body });
    }
    assert.equal((await postProperty({}, "")).status, 401);
    assert.equal((await postProperty({}, cookie, "https://attacker.invalid")).status, 403);
    assert.equal((await postProperty({ tipo_id: "999" })).status, 400);
    assert.equal((await postProperty({ tipo_id: "1 OR 1=1" })).status, 400);
    assert.equal((await postProperty({ valor: "10.123" })).status, 400);
    assert.equal((await postProperty({ nome: " " })).status, 400);
    assert.equal((await db.execute("SELECT COUNT(*) AS count FROM imoveis")).rows[0].count, 0);

    const created = await postProperty();
    assert.equal(created.status, 201, `Cadastro falhou: ${await created.clone().text()}`);
    const { id } = await created.json();
    const { rows: [saved] } = await db.execute({ sql: "SELECT * FROM imoveis WHERE id = ?", args: [id] });
    assert.equal(saved.nome, property.nome);
    assert.equal(saved.descricao, property.descricao);
    assert.equal(saved.tipo_id, 1);
    assert.equal(saved.metros_quadrados, 125.5);
    assert.equal(saved.vagas_garagem, 0);
    assert.equal(saved.andar, null);
    assert.equal(saved.pavimentos, 2);
    assert.equal(saved.tem_piscina, 1);
    assert.equal(saved.tem_churrasqueira, 0);
    assert.equal(saved.permite_animais, 1);
    assert.equal(saved.valor_centavos, 12345678);
    assert.equal(saved.ativo, 1);
    assert.equal(saved.criado_em, saved.atualizado_em);
    assert.ok(Number.isFinite(Date.parse(saved.criado_em)));

    const minimal = await postProperty({ descricao: "", rua: "", numero: "", pavimentos: "", quartos: "", banheiros: "", ativo: "0" });
    assert.equal(minimal.status, 201);
    const { id: minimalId } = await minimal.json();
    const { rows: [minimalSaved] } = await db.execute({ sql: "SELECT * FROM imoveis WHERE id = ?", args: [minimalId] });
    assert.equal(minimalSaved.descricao, null);
    assert.equal(minimalSaved.rua, null);
    assert.equal(minimalSaved.numero, null);
    assert.equal(minimalSaved.pavimentos, null);
    assert.equal(minimalSaved.quartos, 0);
    assert.equal(minimalSaved.banheiros, 0);
    assert.equal(minimalSaved.ativo, 0);

    const listing = await (await fetch(`${base}/admin/imoveis`, { headers: { cookie } })).text();
    assert.ok(listing.includes(`/admin/imoveis/${id}/editar`));
    assert.ok(listing.includes(`/admin/imoveis/${minimalId}/editar`));
    const filteredListing = await (await fetch(`${base}/admin/imoveis?situacao=inativo&tipo=1&busca=Centro`, { headers: { cookie } })).text();
    assert.ok(!filteredListing.includes(`/admin/imoveis/${id}/editar`));
    assert.ok(filteredListing.includes(`/admin/imoveis/${minimalId}/editar`));
    const emptyListing = await (await fetch(`${base}/admin/imoveis?busca=sem-resultados`, { headers: { cookie } })).text();
    assert.ok(emptyListing.includes("Nenhum empreendimento encontrado"));

    const editPath = `/admin/imoveis/${id}/editar`;
    assert.equal((await fetch(`${base}${editPath}`, { redirect: "manual" })).status, 303);
    const editPage = await fetch(`${base}${editPath}`, { headers: { cookie } });
    assert.equal(editPage.status, 200);
    const editHtml = await editPage.text();
    assert.ok(editHtml.includes("Editar empreendimento"));
    assert.ok(editHtml.includes('value="123456.78"'));
    assert.ok(editHtml.includes('value="Rua das Flores"'));
    assert.ok(editHtml.includes("Salvar alterações"));

    async function putProperty(overrides = {}, session = cookie, origin = base, propertyId = id) {
      const body = new FormData();
      for (const [key, value] of Object.entries({ ...property, ...overrides })) body.set(key, value);
      return fetch(`${base}/api/admin/imoveis/${propertyId}`, { method: "PUT", headers: { cookie: session, origin }, body });
    }
    assert.equal((await putProperty({}, "")).status, 401);
    assert.equal((await putProperty({}, cookie, "https://attacker.invalid")).status, 403);
    assert.equal((await putProperty({ tipo_id: "999" })).status, 400);
    assert.equal((await putProperty({}, cookie, base, "999999")).status, 404);
    const updated = await putProperty({ nome: "Residencial atualizado", valor: "900000.25", tem_piscina: "0", ativo: "0" });
    assert.equal(updated.status, 200, `Edição falhou: ${await updated.clone().text()}`);
    assert.equal((await updated.json()).id, id);
    const { rows: [edited] } = await db.execute({ sql: "SELECT * FROM imoveis WHERE id = ?", args: [id] });
    assert.equal(edited.nome, "Residencial atualizado");
    assert.equal(edited.valor_centavos, 90000025);
    assert.equal(edited.tem_piscina, 0);
    assert.equal(edited.ativo, 0);
    assert.equal(edited.criado_em, saved.criado_em);
    assert.equal((await db.execute("SELECT COUNT(*) AS count FROM imoveis")).rows[0].count, 2);
    const refreshedListing = await (await fetch(`${base}/admin/imoveis?busca=atualizado&situacao=inativo`, { headers: { cookie } })).text();
    assert.ok(refreshedListing.includes("Residencial atualizado"));
    assert.ok(refreshedListing.includes(`/admin/imoveis/${id}/editar`));

    const logout = await fetch(`${base}/admin/imoveis`, { method: "POST", headers: { cookie, origin: base }, body: actionForm(html), redirect: "manual" });
    assert.equal(logout.status, 303);
    assert.equal(new URL(logout.headers.get("location"), base).pathname, "/admin/login");
    assert.match(logout.headers.get("set-cookie"), /Max-Age=0/i);
    assert.equal((await fetch(`${base}/admin/imoveis`, { redirect: "manual" })).status, 303);
    assert.equal(await store.resetPassword((await store.findByEmail(email)).id, await hashPassword(randomBytes(24).toString("base64url"))), true);
    assert.equal((await fetch(`${base}/admin/imoveis`, { headers: { cookie }, redirect: "manual" })).status, 303);
    const tables = await db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
    assert.deepEqual(tables.rows.map((row) => row.name).sort(), ["imoveis", "tipos_imoveis", "usuarios"]);
  } finally {
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      const closed = new Promise((resolve) => child.once("close", resolve));
      if (process.platform === "win32") {
        try { execFileSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore", windowsHide: true }); }
        catch { child.kill(); }
      } else { child.kill("SIGTERM"); }
      await closed;
    }
    db.close();
    for (const suffix of ["", "-wal", "-shm"]) {
      for (let attempt = 0; attempt < 20; attempt++) {
        try { await rm(new URL(`${databasePath.href}${suffix}`), { force: true }); break; }
        catch (error) {
          if (error.code !== "EBUSY" && error.code !== "EPERM") throw error;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
    }
    assert.ok(relative(projectRoot, fixtureDir).startsWith(`.next${sep}auth-smoke-app-`));
    await rm(fixtureDir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});
