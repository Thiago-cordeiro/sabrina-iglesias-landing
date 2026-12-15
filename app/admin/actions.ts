"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "../src/lib/db";
import { isValidEmail, normalizeEmail, verifyPassword } from "../src/lib/auth/password.mjs";
import { allowLoginAttempt } from "../src/lib/auth/login-limit.mjs";
import { createUserStore, isAdminEmail } from "../src/lib/auth/users.mjs";
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, SESSION_DURATION_SECONDS } from "../src/lib/auth/tokens.mjs";

export type LoginState = { error: string };

async function hasSameOrigin() {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!origin || !host) return false;
  try {
    const url = new URL(origin);
    return ["http:", "https:"].includes(url.protocol) && url.host === host;
  } catch {
    return false;
  }
}

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await hasSameOrigin())) return { error: "Solicitação inválida. Recarregue a página." };
  const rawEmail = formData.get("email");
  const password = formData.get("password");
  if (typeof rawEmail !== "string" || typeof password !== "string") {
    return { error: "Informe seu e-mail e sua senha." };
  }
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email) || !password.length || password.length > 128) {
    return { error: "E-mail ou senha inválidos." };
  }

  try {
    if (!allowLoginAttempt(email)) {
      return { error: "Muitas tentativas de acesso. Aguarde 15 minutos e tente novamente." };
    }
    const admin = isAdminEmail(email) ? await createUserStore(getDb()).findByEmail(email) : null;
    const valid = await verifyPassword(password, admin?.passwordHash);
    if (!admin || !valid) return { error: "E-mail ou senha inválidos." };

    const cookieStore = await cookies();
    const { token, expiresAt } = createSessionToken(admin);
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      ...SESSION_COOKIE_OPTIONS,
      maxAge: SESSION_DURATION_SECONDS,
      expires: new Date(expiresAt * 1000),
    });
  } catch {
    // Never send database errors, credentials or hashes to the browser/logs.
    return { error: "Não foi possível acessar o painel agora. Tente novamente em instantes." };
  }
  redirect("/admin/imoveis");
}

export async function logout() {
  if (!(await hasSameOrigin())) throw new Error("Solicitação inválida.");
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  redirect("/admin/login");
}
