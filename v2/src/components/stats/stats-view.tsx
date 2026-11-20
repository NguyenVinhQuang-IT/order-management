"use client";

import { useState, type FormEvent } from "react";
import { SlidersHorizontalIcon } from "lucide-react";
import { sileo, Toaster } from "sileo";
import { DonutChart } from "@/components/arc/donut-chart/donut-chart";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/arc/drawer/drawer";
import { StackedBarChart, type StackRow } from "@/components/stats/stacked-bar-chart";
import { CardFilterField } from "@/components/card-filter-field";
import { ProcessFilterField } from "@/components/process-filter-field";
import { Button } from "@/components/ui/button";
import { loadStats } from "@/lib/stats-api";
import type { StatsViewProps } from "@/types/stats-view";

const controlClass =
  "w-full rounded-xl border border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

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
  "#D35400",
];

const countFormat = new Intl.NumberFormat("vi-VN");

function formatCount(value: number) {
  return countFormat.format(value);
}

function positiveIds(values: string[]) {
  const seen = new Set<number>();
  for (const value of values) {
    const id = Number(value);
    if (Number.isInteger(id) && id > 0) seen.add(id);
  }
  return [...seen];
}

export function StatsView({ cards, processes, initial }: StatsViewProps) {
  const [query, setQuery] = useState("");
  const [processIds, setProcessIds] = useState<string[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cardIds, setCardIds] = useState<string[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [stats, setStats] = useState(initial);
  const [barGroup, setBarGroup] = useState<"day" | "card">("day");
  const [tableGroup, setTableGroup] = useState<"employee" | "process">("employee");

  const series = processes.map((item, index) => ({
    key: item.id,
    label: item.name,
    color: CHART_JS_COLORS[index % CHART_JS_COLORS.length] ?? "#C9CBCF",
  }));
  const colorByProcess = new Map(series.map((item) => [item.key, item.color]));
  const donut = stats.processes
    .filter((item) => item.count > 0)
    .map((item) => ({
      key: item.id,
      label: item.label,
      value: item.count,
      color: colorByProcess.get(item.id),
    }));
  const dayRows: StackRow[] = stats.days.map((day) => ({
    id: day.id,
    label: day.label,
    parts: day.byProcess.map((part) => ({ key: part.id, value: part.count })),
  }));
  const cardRows: StackRow[] = stats.employees.map((employee) => ({
    id: employee.id,
    label: employee.id,
    parts: employee.byProcess.map((part) => ({ key: part.id, value: part.count })),
  }));
  const barRows = barGroup === "day" ? dayRows : cardRows;
  const tableRows =
    tableGroup === "employee"
      ? stats.employees.map((row) => ({
          id: row.id,
          label: `${row.id} ${row.name}`.trim(),
          count: row.count,
          seconds: row.seconds,
        }))
      : stats.processes.map((row) => ({
          id: row.id,
          label: row.label,
          count: row.count,
          seconds: row.seconds,
        }));
  const orderTotal = tableRows.reduce((sum, row) => sum + row.count, 0);
  const secondTotal = tableRows.reduce((sum, row) => sum + row.seconds, 0);
  const nameHeader = tableGroup === "employee" ? "Nhân viên" : "Công đoạn";
  const hasDraft = query.trim() !== "" || processIds.length > 0 || cardIds.length > 0 || from !== "" || to !== "";
  const metrics = [
    { label: "Đơn đã nhập", value: formatCount(stats.total) },
    { label: "Mã CO", value: formatCount(stats.coCodes) },
    { label: "Mã PD", value: formatCount(stats.pdCodes) },
    { label: "Mã SO", value: formatCount(stats.soCodes) },
  ];

  async function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    try {
      const next = await loadStats({
        query,
        processIds: positiveIds(processIds),
        employeeIds: positiveIds(cardIds),
        from,
        to,
      });
      setStats(next);
      setFilterOpen(false);
    } catch (error) {
      sileo.error({
        title: "Không lọc được",
        description: error instanceof Error ? error.message : "Có lỗi xảy ra",
      });
    } finally {
      setPending(false);
    }
  }

  function clearFilters() {
    setQuery("");
    setProcessIds([]);
    setCardIds([]);
    setFrom("");
    setTo("");
  }

  return (
    <>
      <Toaster position="top-center" theme="light" options={{ duration: 3000 }} />
      <main
        aria-busy={pending}
        className="mx-auto flex h-full min-h-0 w-full max-w-[1760px] flex-1 flex-col overflow-y-auto px-4 pt-1 pb-4 md:px-5"
      >
        <div className="shrink-0">
          <Drawer open={filterOpen} onOpenChange={setFilterOpen}>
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
              <form className="flex flex-col gap-4" onSubmit={applyFilters}>
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium">Mã</span>
                  <textarea
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={"Mỗi dòng một mã"}
                    aria-label="Lọc theo mã"
                    spellCheck={false}
                    rows={8}
                    className={`${controlClass} min-h-48 resize-none py-2`}
                  />
                </label>
                <CardFilterField cards={cards} value={cardIds} onValueChange={setCardIds} />
                <ProcessFilterField processes={processes} value={processIds} onValueChange={setProcessIds} />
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
                <div className="sticky bottom-0 flex gap-2 bg-white pt-2">
                  <Button type="submit" disabled={pending} className="h-10 flex-1 shadow-none">
                    {pending ? "Đang lọc" : "Lọc"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending || !hasDraft}
                    onClick={clearFilters}
                    className="h-10 flex-1 rounded-lg border-red-500 bg-white text-[13px] font-medium text-red-500 shadow-none hover:bg-red-50 hover:text-red-500 disabled:opacity-100"
                  >
                    Xóa bộ lọc
                  </Button>
                </div>
              </form>
            </DrawerContent>
          </Drawer>
        </div>

        <section
          className={`mt-4 shrink-0 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ${pending ? "opacity-60" : ""}`}
          aria-label="Chỉ số"
        >
          {metrics.map((item) => (
            <article key={item.label} className="rounded-2xl border border-[#e6e6e6] bg-white px-5 py-4">
              <p className="text-[13px] text-[#737373]">{item.label}</p>
              <p className="mt-3 text-[40px] leading-none font-semibold tracking-tight tabular-nums">{item.value}</p>
            </article>
          ))}
        </section>

        <section
          className={`mt-4 grid shrink-0 grid-cols-1 gap-4 desk:h-[40rem] desk:grid-cols-3 ${pending ? "opacity-60" : ""}`}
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
                  maxSegments={donut.length + 1}
                  data={donut}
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
              {barRows.length === 0 ? (
                <p className="absolute inset-0 flex items-center justify-center text-[13px] text-[#737373]">
                  Chưa có đơn hàng.
                </p>
              ) : (
                <div className="absolute inset-0">
                  <StackedBarChart
                    rows={barRows}
                    series={series}
                    label={
                      barGroup === "day"
                        ? "Tổng đơn theo ngày, xếp chồng theo công đoạn"
                        : "Tổng đơn theo số thẻ, xếp chồng theo công đoạn"
                    }
                    formatValue={formatCount}
                  />
                </div>
              )}
            </div>
          </article>
        </section>

        <section
          className={`mt-4 shrink-0 rounded-2xl border border-[#e6e6e6] bg-white px-4 py-3 ${pending ? "opacity-60" : ""}`}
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
                {tableRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[#737373]">
                      Chưa có đơn hàng.
                    </td>
                  </tr>
                ) : (
                  tableRows.map((row) => (
                    <tr key={row.id} className="border-b border-[#f3f3f3]">
                      <td className="py-2 pr-3 text-[#171717]">{row.label}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#171717]">{formatCount(row.count)}</td>
                      <td className="py-2 pl-3 text-right tabular-nums text-[#171717]">{formatCount(row.seconds)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="sticky bottom-0 bg-white">
                <tr className="border-t border-[#e6e6e6] font-semibold text-[#171717]">
                  <td className="py-2 pr-3">Tổng</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCount(orderTotal)}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{formatCount(secondTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
