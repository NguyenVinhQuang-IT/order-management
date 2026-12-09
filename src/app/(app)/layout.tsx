import NavBar from "@/components/nav-menu";
import { NavigationScreen } from "@/components/navigation-screen";
import { getEmployee } from "@/lib/employees";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { verifySession } from "@/lib/session-token";
import { cookies } from "next/headers";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  const employee = session ? await getEmployee(session.id) : null;

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0">
        <NavBar
          account={
            employee ? { name: employee.name, role: employee.role } : null
          }
        />
      </div>
      <NavigationScreen>{children}</NavigationScreen>
    </div>
  );
}
