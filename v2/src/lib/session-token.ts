import type { SessionClaims, SessionJwtPayload, SessionRole } from "@/types/session-token";
import { errors, jwtVerify, SignJWT } from "jose";

/** Phiên đăng nhập sống 30 ngày. Cookie Max-Age dùng cùng số này. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export const SESSION_COOKIE = "session";

const ALGORITHM = "HS256";

function secretKey(): Uint8Array {
  const bytes = new TextEncoder().encode(process.env.AUTH_SECRET ?? "");
  // HS256 cần khóa 256 bit. Khóa ngắn hơn vẫn ký được, nhưng dễ bị dò.
  if (bytes.byteLength < 32) {
    throw new Error("AUTH_SECRET phải có ít nhất 32 byte.");
  }
  return bytes;
}

function isSessionRole(role: string): role is SessionRole {
  return role === "employee" || role === "manager";
}

export async function signSession(claims: SessionClaims): Promise<string> {
  if (!Number.isInteger(claims.id) || claims.id <= 0) {
    throw new Error("Số thẻ không hợp lệ.");
  }
  if (!isSessionRole(claims.role)) {
    throw new Error("Vai trò không hợp lệ.");
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  return new SignJWT({ id: claims.id, role: claims.role })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + SESSION_MAX_AGE_SECONDS)
    .sign(secretKey());
}

export async function verifySession(token: string): Promise<SessionClaims | null> {
  const key = secretKey();
  try {
    const { payload } = await jwtVerify<SessionJwtPayload>(token, key, {
      algorithms: [ALGORITHM],
    });
    if (!Number.isInteger(payload.id) || payload.id <= 0) return null;
    if (!isSessionRole(payload.role)) return null;
    return { id: payload.id, role: payload.role };
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}
