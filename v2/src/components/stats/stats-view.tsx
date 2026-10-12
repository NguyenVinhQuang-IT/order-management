"use client";

import { useState } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/arc/drawer/drawer";
import { PROCESSES } from "@/components/orders/entry/stages";

const controlClass =
  "w-full rounded-xl border border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const METRICS = [
  { label: "Đơn đã nhập", value: "37.614" },
  { label: "Mã CO", value: "12.758" },
  { label: "Mã PD", value: "12.556" },
  { label: "Tổng số giây", value: "—" },
];

export function StatsView() {
  const [query, setQuery] = useState("");
  const [process, setProcess] = useState("");
  const [kind, setKind] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0">
        <NavBar />
      </div>
      <main className="mx-auto mb-4 flex min-h-0 w-full max-w-[1760px] flex-1 flex-col overflow-auto px-4 pt-4 pb-7 md:px-5">
        <div className="mt-8">
          <Drawer>
            <DrawerTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e6e6e6] bg-white px-3 text-[13px] font-medium text-[#171717] hover:bg-[#f3f3f3]"
              >
                <SlidersHorizontalIcon className="size-4" />
                Bộ lọc
              </button>
            </DrawerTrigger>
            <DrawerContent title="Bộ lọc" description="Lọc đơn hàng trong thống kê." side="right">
              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium">Tìm kiếm</span>
                  <textarea
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={"Mã CO, mã PD, mã NV, ghi chú\nMỗi dòng một mã"}
                    spellCheck={false}
                    rows={8}
                    className={`${controlClass} min-h-48 resize-none py-2`}
                  />
                </label>
                <FilterSelect label="Công đoạn" value={process} onChange={setProcess}>
                  <option value="">Tất cả</option>
                  {PROCESSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </FilterSelect>
                <FilterSelect label="Loại mã" value={kind} onChange={setKind}>
                  <option value="">Tất cả</option>
                  <option value="CO">CO</option>
                  <option value="PD">PD</option>
                </FilterSelect>
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium">Từ ngày</span>
                  <input
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={(event) => setFrom(event.target.value)}
                    className={`${controlClass} h-10`}
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium">Đến ngày</span>
                  <input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(event) => setTo(event.target.value)}
                    className={`${controlClass} h-10`}
                  />
                </label>
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        <section
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Chỉ số"
        >
          {METRICS.map((item) => (
            <article
              key={item.label}
              className="rounded-2xl border border-[#e6e6e6] bg-white px-5 py-4"
            >
              <p className="text-[13px] text-[#737373]">{item.label}</p>
              <p className="mt-3 text-[40px] leading-none font-semibold tracking-tight tabular-nums">
                {item.value}
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] font-medium">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} h-10`}
      >
        {children}
      </select>
    </label>
  );
}
