import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { NavigationScreen } from "@/components/navigation-screen";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0">
        <NavBar />
      </div>
      <NavigationScreen>{children}</NavigationScreen>
    </div>
  );
}
