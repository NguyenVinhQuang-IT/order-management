"use client";

import { useState } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import { DonutChart } from "@/components/arc/donut-chart/donut-chart";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/arc/drawer/drawer";
import { StackedBarChart, type StackRow } from "@/components/stats/stacked-bar-chart";

const PROCESSES = [
  "Xếp bản nhận đơn",
  "Kiểm đơn với mẫu",
  "Phân hình thể màu, phân số lượng tem chuyển in",
  "Lưu thông số sản phẩm",
  "Sắp xếp seka",
  "Làm đơn",
  "Kiểm đơn",
  "Gửi layout đơn sản xuất",
  "Làm file bản nhựa",
  "Làm layout",
  "Làm đơn mẫu",
  "Bù đơn",
  "Vẽ, cắt hình giày",
  "Lưu macro",
  "Upload hình giày lên hệ thống",
  "Viết code",
  "Lưu size đối chiếu",
  "Lưu BTW",
  "Đơn lỗi",
];

const controlClass =
  "w-full rounded-xl border border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const METRICS = [
  { label: "Đơn đã nhập", value: "37.614" },
  { label: "Mã CO", value: "12.758" },
  { label: "Mã PD", value: "12.556" },
  { label: "Mã SO", value: "—" },
];

const countFormat = new Intl.NumberFormat("vi-VN");

function formatCount(value: number) {
  return countFormat.format(value);
}

/** Placeholder shares. They sum to the “Đơn đã nhập” card and do not follow the filters yet. */
const PROCESS_SHARES = [
  { key: "lam-don", label: "Làm đơn", value: 8200, color: "#FF6384" },
  { key: "kiem-don", label: "Kiểm đơn", value: 7100, color: "#36A2EB" },
  { key: "xep-ban-nhan-don", label: "Xếp bản nhận đơn", value: 5400, color: "#FFCE56" },
  { key: "lam-layout", label: "Làm layout", value: 3100, color: "#4BC0C0" },
  { key: "kiem-don-voi-mau", label: "Kiểm đơn với mẫu", value: 2400, color: "#9966FF" },
  { key: "lam-don-mau", label: "Làm đơn mẫu", value: 1800, color: "#FF9F40" },
  { key: "bu-don", label: "Bù đơn", value: 1500, color: "#2ECC71" },
  { key: "gui-layout-don-san-xuat", label: "Gửi layout đơn sản xuất", value: 1400, color: "#E74C3C" },
  { key: "lam-file-ban-nhua", label: "Làm file bản nhựa", value: 1200, color: "#5DADE2" },
  { key: "phan-hinh-the-mau-tem-chuyen-in", label: "Phân hình thể màu, phân số lượng tem chuyển in", value: 1100, color: "#F39C12" },
  { key: "sap-xep-seka", label: "Sắp xếp seka", value: 980, color: "#1ABC9C" },
  { key: "luu-thong-so-san-pham", label: "Lưu thông số sản phẩm", value: 860, color: "#C39BD3" },
  { key: "ve-cat-hinh-giay", label: "Vẽ, cắt hình giày", value: 720, color: "#F1948A" },
  { key: "luu-macro", label: "Lưu macro", value: 540, color: "#48C9B0" },
  { key: "upload-hinh-giay", label: "Upload hình giày lên hệ thống", value: 430, color: "#F7DC6F" },
  { key: "viet-code", label: "Viết code", value: 380, color: "#AF7AC5" },
  { key: "luu-size-doi-chieu", label: "Lưu size đối chiếu", value: 250, color: "#85C1E9" },
  { key: "luu-btw", label: "Lưu BTW", value: 180, color: "#E59866" },
  { key: "don-loi", label: "Đơn lỗi", value: 74, color: "#7DCEA0" },
];

const CHART_JS_COLORS = [
  "#FF6384",
  "#36A2EB",
  "#FFCE56",
  "#4BC0C0",
  "#9966FF",
  "#FF9F40",
  "#2ECC71",
  "#E74C3C",
  "#5DADE2",
  "#F39C12",
  "#1ABC9C",
  "#C39BD3",
  "#F1948A",
  "#48C9B0",
  "#F7DC6F",
  "#AF7AC5",
  "#85C1E9",
  "#E59866",
  "#7DCEA0",
];

const BAR_SERIES = PROCESS_SHARES.map((item, index) => ({
  ...item,
  color: CHART_JS_COLORS[index] ?? "#C9CBCF",
}));

const CARD_GROUPS = ["169", "315", "1141", "1326", "1416", "1701", "1964", "2032", "2730", "3415"];

const BARS_BY_DAY = buildBars(recentDayLabels(14), PROCESS_SHARES);
const BARS_BY_CARD = buildBars(
  CARD_GROUPS.map((id) => ({ id, label: id })),
  PROCESS_SHARES,
);

const PROCESS_TABLE = PROCESS_SHARES.map((item, index) => ({
  id: item.key,
  label: item.label,
  count: item.value,
  seconds: item.value * (20 + (index % 4) * 10),
}));
const TABLE_ORDER_TOTAL = PROCESS_TABLE.reduce((sum, row) => sum + row.count, 0);
const TABLE_SECOND_TOTAL = PROCESS_TABLE.reduce((sum, row) => sum + row.seconds, 0);
const EMPLOYEE_COUNTS = spread(TABLE_ORDER_TOTAL, CARD_GROUPS.length, 2);
const EMPLOYEE_SECONDS = spread(TABLE_SECOND_TOTAL, CARD_GROUPS.length, 3);
const EMPLOYEE_TABLE = CARD_GROUPS.map((id, index) => ({
  id,
  label: id,
  count: EMPLOYEE_COUNTS[index] ?? 0,
  seconds: EMPLOYEE_SECONDS[index] ?? 0,
})).sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));

export function StatsView() {
  const [query, setQuery] = useState("");
  const [process, setProcess] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [barGroup, setBarGroup] = useState<"day" | "card">("day");
  const [tableGroup, setTableGroup] = useState<"employee" | "process">("employee");
  const barRows = barGroup === "day" ? BARS_BY_DAY : BARS_BY_CARD;
  const tableRows = tableGroup === "employee" ? EMPLOYEE_TABLE : PROCESS_TABLE;
  const nameHeader = tableGroup === "employee" ? "Nhân viên" : "Công đoạn";

  return (
    <main className="mx-auto flex h-full min-h-0 w-full max-w-[1760px] flex-1 flex-col overflow-y-auto px-4 pt-1 pb-4 md:px-5">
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
          className="mt-4 grid shrink-0 grid-cols-1 gap-4 desk:h-[40rem] desk:grid-cols-3"
          aria-label="Biểu đồ"
        >
          <article className="flex h-[28rem] min-h-0 flex-col overflow-hidden rounded-2xl border border-[#e6e6e6] bg-white px-4 py-3 desk:h-full">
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
          <article className="flex h-[28rem] min-h-0 flex-col overflow-hidden rounded-2xl border border-[#e6e6e6] bg-white px-4 py-3 desk:col-span-2 desk:h-full">
            <div className="flex shrink-0 items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold text-[#171717]">Số đơn</h2>
              <select
                value={barGroup}
                onChange={(event) => setBarGroup(event.target.value as "day" | "card")}
                aria-label="Loại dữ liệu thống kê"
                className="h-9 max-w-[16rem] rounded-lg border border-[#e6e6e6] bg-white px-2.5 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="day">Tổng đơn theo ngày</option>
                <option value="card">Tổng đơn theo số thẻ</option>
              </select>
            </div>
            <div className="relative mt-3 min-h-0 flex-1">
              <div className="absolute inset-0">
                <StackedBarChart
                  rows={barRows}
                  series={BAR_SERIES}
                  label={barGroup === "day" ? "Tổng đơn theo ngày, xếp chồng theo công đoạn" : "Tổng đơn theo số thẻ, xếp chồng theo công đoạn"}
                  formatValue={formatCount}
                />
              </div>
            </div>
          </article>
        </section>

        <section
          className="mt-4 shrink-0 rounded-2xl border border-[#e6e6e6] bg-white px-4 py-3"
          aria-label="Bảng thống kê"
        >
          <div className="flex shrink-0 items-center justify-between gap-3">
            <h2 className="text-[13px] font-semibold text-[#171717]">Bảng kê</h2>
            <select
              value={tableGroup}
              onChange={(event) => setTableGroup(event.target.value as "employee" | "process")}
              aria-label="Nhóm bảng thống kê"
              className="h-9 max-w-[16rem] rounded-lg border border-[#e6e6e6] bg-white px-2.5 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="employee">Theo nhân viên</option>
              <option value="process">Theo công đoạn</option>
            </select>
          </div>
          <div className="mt-3">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-[#e6e6e6] text-[#737373]">
                  <th className="py-2 pr-3 font-medium">{nameHeader}</th>
                  <th className="px-3 py-2 text-right font-medium">Đơn</th>
                  <th className="py-2 pl-3 text-right font-medium">Số giây</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row) => (
                  <tr key={row.id} className="border-b border-[#f3f3f3]">
                    <td className="py-2 pr-3 text-[#171717]">{row.label}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-[#171717]">{formatCount(row.count)}</td>
                    <td className="py-2 pl-3 text-right tabular-nums text-[#171717]">{formatCount(row.seconds)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="sticky bottom-0 bg-white">
                <tr className="border-t border-[#e6e6e6] font-semibold text-[#171717]">
                  <td className="py-2 pr-3">Tổng</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCount(TABLE_ORDER_TOTAL)}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{formatCount(TABLE_SECOND_TOTAL)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </main>
  );
}

function recentDayLabels(count: number) {
  const end = new Date(2026, 9, 12);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (count - 1 - index));
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return { id: `${date.getFullYear()}-${month}-${day}`, label: `${day}/${month}` };
  });
}

function buildBars(
  groups: { id: string; label: string }[],
  series: { key: string; value: number }[],
): StackRow[] {
  const columns = series.map((item, seriesIndex) => spread(item.value, groups.length, seriesIndex + 1));
  return groups.map((group, groupIndex) => ({
    id: group.id,
    label: group.label,
    parts: series.map((item, seriesIndex) => ({
      key: item.key,
      value: columns[seriesIndex][groupIndex],
    })),
  }));
}

function spread(total: number, count: number, salt: number) {
  const weights = Array.from({ length: count }, (_, index) => 1 + ((index * 3 + salt * 5) % 7));
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const values = weights.map((weight) => Math.floor((total * weight) / weightSum));
  let rest = total - values.reduce((sum, value) => sum + value, 0);
  for (let index = 0; rest > 0; index += 1, rest -= 1) values[index % count] += 1;
  return values;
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
      <span className="text-[13px] fo nt-medium">{label}</span>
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
