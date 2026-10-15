// import { SESSION_COOKIE, verifySession } from "@/lib/session-token";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  // Tạm tắt kiểm tra phiên cho đến khi CRUD số thẻ xong.
  // const token = request.cookies.get(SESSION_COOKIE)?.value;
  // const session = token ? await verifySession(token) : null;
  //
  // if (!session) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }
  // if (session.role !== "manager") {
  //   return NextResponse.redirect(new URL("/", request.url));
  // }
  return NextResponse.next();
}

export const config = {
  matcher: "/employee",
};
