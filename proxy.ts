import { NextResponse, type NextRequest } from "next/server";
import { authenticateAdminToken } from "./app/src/lib/auth/session";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "./app/src/lib/auth/tokens.mjs";

function secureResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return secureResponse(NextResponse.next());

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  try {
    const admin = await authenticateAdminToken(token);
    if (admin) return secureResponse(NextResponse.next());
  } catch {
    // Fail closed if the session database is unavailable.
    return secureResponse(new NextResponse("Não foi possível verificar seu acesso. Tente novamente em instantes.", { status: 503 }));
  }

  const response = request.nextUrl.pathname.startsWith("/api/")
    ? NextResponse.json({ error: "Não autenticado." }, { status: 401 })
    : NextResponse.redirect(new URL("/admin/login", request.url), 303);
  if (token) response.cookies.set(SESSION_COOKIE_NAME, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return secureResponse(response);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
