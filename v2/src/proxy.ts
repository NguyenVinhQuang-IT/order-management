import { SESSION_COOKIE, verifySession } from "@/lib/session-token";
import { NextResponse, type NextRequest } from "next/server";

const MANAGER_PREFIXES = ["/employee", "/dashboard"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const managerOnly = MANAGER_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (managerOnly && session.role !== "manager") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|login|favicon.ico|.*\\.(?:png|svg|ico|jpg|jpeg|webp|gif)$).*)"],
};
