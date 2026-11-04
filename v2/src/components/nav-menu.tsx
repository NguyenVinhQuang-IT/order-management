"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { clearSessionCookie } from "@/lib/session-cookie";
import { roleLabel } from "@/lib/utils";
import type { NavBarProps } from "@/types/nav-menu";
import { Easing, motion, Transition } from "framer-motion";
import { ClipboardList, LayoutDashboard, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const MotionLink = motion.create(Link);

const navItems = [
  {
    label: <span className="flex items-center gap-2"><ClipboardList /><span>Nhập đơn</span></span>,
    href: "/",
    managerOnly: false,
  },
  {
    label: <span className="flex items-center gap-2"><User /><span>Số thẻ</span></span>,
    href: "/employee",
    managerOnly: true,
  },
  {
    label: <span className="flex items-center gap-2"><LayoutDashboard /><span>Thống kê</span></span>,
    href: "/dashboard",
    managerOnly: false,
  },
];

export default function NavBar({ account }: NavBarProps) {
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <div className="w-full flex items-center justify-between mt-3 px-10 mb-10 select-none">
      <nav className="flex items-center justify-center">
        <ul className="flex items-center md:gap-4 gap-1 min-h-10">
          {navItems
            .filter((item) => !item.managerOnly || account?.role === "manager")
            .map((item) => (
              <NavItem key={item.href} item={item} />
            ))}
        </ul>
      </nav>
      <div className="flex items-center gap-3">
        {account ? (
          <span className="flex items-center gap-2 py-1 pr-3 pl-1 border rounded-md">
            <img src={"https://api.dicebear.com/10.x/lorelei/svg?seed=" + account.name} width={50} alt="" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-[#171717]">{account.name}</span>
              <span className="text-[0.7em] text-gray-500">{roleLabel(account.role)}</span>
            </div>
          </span>
        ) : (
          <span className="text-sm text-[#737373]">Chưa đăng nhập</span>
        )}
        <button type="button" className="hover:opacity-50 text-red-500" onClick={() => setConfirmLogout(true)}>
          Đăng xuất
        </button>
      </div>
      {confirmLogout ? (
        <ConfirmDialog
          title="Đăng xuất"
          description="Bạn sẽ cần đăng nhập lại để tiếp tục."
          confirmLabel="Đăng xuất"
          pendingLabel="Đang đăng xuất"
          onClose={() => setConfirmLogout(false)}
          onConfirm={() => {
            clearSessionCookie();
            setConfirmLogout(false);
            router.push("/login");
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

const SPRING_CONFIG_TEXT = {
  type: "spring",
  stiffness: 320,
  damping: 32,
  mass: 1.3,
} as Transition;

const EASE_CUBIC_CONFIG = {
  duration: 0.5,
  ease: [0.32, 0.72, 0, 1] as Easing,
} as Transition;

function NavItem({ item }: { item: (typeof navItems)[0] }) {
  return (
    <li className="text-xs md:text-base font-semibold">
      <MotionLink
        href={item.href}
        className="relative px-2 py-2 rounded-md overflow-hidden block"
        initial="initial"
        whileHover="hover"
        variants={{
          initial: {},
          hover: {},
        }}
      >
        <span className="relative text-transparent">{item.label}</span>

        <motion.span
          className="z-2 absolute inset-0 w-full h-full flex items-center justify-center"
          initial={{
            y: 0,
            scale: 1,
            rotate: 0,
          }}
          variants={{
            hover: {
              y: -100,
              scale: 0.5,
              rotate: -30,
            },
          }}
          transition={SPRING_CONFIG_TEXT}
        >
          {item.label}
        </motion.span>

        <motion.span
          className="absolute inset-0 bg-blue-500 w-full h-full scale-x-150 z-1 overflow-hidden"
          initial={{
            y: 100,
            rotate: -40,
          }}
          variants={{
            hover: {
              y: 0,
              rotate: 0,
            },
          }}
          transition={EASE_CUBIC_CONFIG}
        >
          <motion.span
            className="absolute inset-0 bg-neutral-900 w-full h-full"
            initial={{
              y: 150,
              rotate: -60,
            }}
            variants={{
              hover: {
                y: 0,
                rotate: 0,
              },
            }}
            transition={EASE_CUBIC_CONFIG}
          ></motion.span>
        </motion.span>

        <motion.span
          className="z-2 absolute inset-0 flex items-center justify-center text-white"
          initial={{
            y: 180,
            rotate: -60,
            scale: 0.5,
          }}
          variants={{
            hover: {
              y: 0,
              rotate: 0,
              scale: 1,
            },
          }}
          transition={SPRING_CONFIG_TEXT}
        >
          {item.label}
        </motion.span>
      </MotionLink>
    </li>
  );
}
