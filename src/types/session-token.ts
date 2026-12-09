import type { JWTPayload } from "jose";

export type SessionRole = "employee" | "manager";

export type SessionClaims = {
  id: number;
  role: SessionRole;
};

export type SessionJwtPayload = JWTPayload & {
  id: number;
  role: string;
};
