import Link from "next/link";

function Mark() {
  return (
    <svg
      className="block text-parchment"
      viewBox="0 0 18 18"
      width="18"
      height="18"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M3.2 6.2 9 3.1l5.8 3.1v9.2H3.2V6.2Zm1.6 1.1v6.9h8.4V7.3L9 5.1 4.8 7.3Z"
      />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 h-11 bg-black text-white">
      <div className="mx-auto flex h-full max-w-[1440px] items-center px-[22px]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[12px] leading-none tracking-[-0.12px] text-white hover:text-white/70"
          aria-label="Trang chủ"
        >
          <Mark />
          <span>Trang chủ</span>
        </Link>
      </div>
    </header>
  );
}
