"use client";

import { WanderingEyes } from "@/components/wandering-eyes";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function NavigationScreen({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [readyPath, setReadyPath] = useState(pathname);
  const waiting = readyPath !== pathname;

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setReadyPath(pathname), Math.random() * 2500);
    return () => window.clearTimeout(timer);
  }, [pathname, waiting]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={waiting ? "hidden" : "flex min-h-0 flex-1 flex-col"}>{children}</div>
      {waiting ? (
        <div className="flex min-h-0 flex-1 items-center justify-center text-[#171717]">
          <WanderingEyes className="h-16 w-40" />
        </div>
      ) : null}
    </div>
  );
}
