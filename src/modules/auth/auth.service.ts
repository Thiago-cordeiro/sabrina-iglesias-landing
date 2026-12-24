import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { createUserStore, isAdminEmail } from "./auth.repository.mjs";
import { SESSION_COOKIE_NAME, sessionMatchesUser, verifySessionToken } from "./tokens.mjs";

export async function authenticateAdminToken(token: string | undefined) {
  const session = verifySessionToken(token);
  if (!session) return null;

  const user = await createUserStore(getDb()).findById(session.userId);
  if (!user || !isAdminEmail(user.email) || !sessionMatchesUser(session, user)) return null;
  return { id: user.id, email: user.email };
}

// React cache only deduplicates within this render, never between requests/users.
export const getCurrentAdmin = cache(async () => {
  await connection();
  return authenticateAdminToken((await cookies()).get(SESSION_COOKIE_NAME)?.value);
});

// Use inside every protected page, Server Action and future admin data service.
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
