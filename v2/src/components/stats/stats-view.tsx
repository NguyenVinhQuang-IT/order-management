"use client";

import { useState } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { DonutChart } from "@/components/arc/donut-chart/donut-chart";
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

const countFormat = new Intl.NumberFormat("vi-VN");

function formatCount(value: number) {
  return countFormat.format(value);
}

/** Placeholder shares. They sum to the “Đơn đã nhập” card and do not follow the filters yet. */
const PROCESS_SHARES = [
  { key: "lam-don", label: "Làm đơn", value: 8200, color: "#0891B2" },
  { key: "kiem-don", label: "Kiểm đơn", value: 7100, color: "#7C3AED" },
  { key: "xep-ban-nhan-don", label: "Xếp bản nhận đơn", value: 5400, color: "#2563EB" },
  { key: "lam-layout", label: "Làm layout", value: 3100, color: "#D97706" },
  { key: "kiem-don-voi-mau", label: "Kiểm đơn với mẫu", value: 2400, color: "#EA580C" },
  { key: "lam-don-mau", label: "Làm đơn mẫu", value: 1800, color: "#4F46E5" },
  { key: "bu-don", label: "Bù đơn", value: 1500, color: "#65A30D" },
  { key: "gui-layout-don-san-xuat", label: "Gửi layout đơn sản xuất", value: 1400, color: "#E11D48" },
  { key: "lam-file-ban-nhua", label: "Làm file bản nhựa", value: 1200, color: "#0D9488" },
  { key: "phan-hinh-the-mau-tem-chuyen-in", label: "Phân hình thể màu, phân số lượng tem chuyển in", value: 1100, color: "#16A34A" },
  { key: "sap-xep-seka", label: "Sắp xếp seka", value: 980, color: "#CA8A04" },
  { key: "luu-thong-so-san-pham", label: "Lưu thông số sản phẩm", value: 860, color: "#C026D3" },
  { key: "ve-cat-hinh-giay", label: "Vẽ, cắt hình giày", value: 720, color: "#DB2777" },
  { key: "luu-macro", label: "Lưu macro", value: 540, color: "#0369A1" },
  { key: "upload-hinh-giay", label: "Upload hình giày lên hệ thống", value: 430, color: "#B45309" },
  { key: "viet-code", label: "Viết code", value: 380, color: "#059669" },
  { key: "luu-size-doi-chieu", label: "Lưu size đối chiếu", value: 250, color: "#9333EA" },
  { key: "luu-btw", label: "Lưu BTW", value: 180, color: "#F59E0B" },
  { key: "don-loi", label: "Đơn lỗi", value: 74, color: "#DC2626" },
];

export function StatsView() {
  const [query, setQuery] = useState("");
  const [process, setProcess] = useState("");
  const [kind, setKind] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0 [&>div]:mb-3!">
        <NavBar />
      </div>
      <main className="mx-auto flex min-h-0 w-full max-w-[1760px] flex-1 flex-col overflow-hidden px-4 pt-1 pb-4 md:px-5">
        <div className="shrink-0">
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
          className="mt-4 shrink-0 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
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

        <section
          className="mt-4 grid min-h-0 flex-1 basis-0 grid-cols-1 grid-rows-1 gap-4 overflow-hidden desk:grid-cols-3"
          aria-label="Biểu đồ"
        >
          <article className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#e6e6e6] bg-white px-4 py-3">
            <h2 className="shrink-0 text-[13px] font-semibold text-[#171717]">Tỷ lệ theo công đoạn</h2>
            <div className="relative mt-3 min-h-0 flex-1">
              <div className="absolute inset-0">
                <DonutChart
                  className="h-full min-h-0"
                  label="Tỷ lệ theo công đoạn"
                  unit="đơn"
                  totalLabel="Tổng"
                  emptyLabel="Chưa có dữ liệu"
                  formatValue={formatCount}
                  groupBelow={0}
                  maxSegments={PROCESS_SHARES.length + 1}
                  data={PROCESS_SHARES}
                />
              </div>
            </div>
          </article>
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
