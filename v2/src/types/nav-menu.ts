import type { SessionRole } from "@/types/session-token";

export type NavAccount = {
  name: string;
  role: SessionRole;
};

export type NavBarProps = {
  account: NavAccount | null;
};
