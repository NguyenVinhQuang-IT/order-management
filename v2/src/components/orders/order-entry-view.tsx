"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ClipboardListIcon,
  MoreHorizontalIcon,
  PlusIcon,
} from "lucide-react";
import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProcessChipRail } from "@/components/orders/process-chip-rail";
import { cn } from "@/lib/utils";
import CoverflowDrag from "@/components/coverflow-drag";
import { EntryFields } from "@/components/orders/entry/entry-fields";
import { PROCESSES, stageIdForLabel } from "@/components/orders/entry/stages";
import SloshGauge from "../SloshGauge";

type Kind = "CO" | "PD";

type OrderRow = {
  id: string;
  code: string;
  kind: Kind;
  process: string;
  employeeId: string;
  seconds: string;
  enteredAt: string;
  note: string;
};

const SAMPLE: OrderRow[] = [

  {
    id: "1",
    code: "CO-24081",
    kind: "CO",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "45",
    enteredAt: "2026-10-06T09:12:04",
    note: "",
  },
  {
    id: "2",
    code: "CO-24092",
    kind: "CO",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-06T09:40:18",
    note: "Thiếu file in",
  },
  {
    id: "3",
    code: "PD-11820",
    kind: "PD",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "60",
    enteredAt: "2026-10-05T16:02:41",
    note: "",
  },
  {
    id: "4",
    code: "CO-23910",
    kind: "CO",
    process: "Xếp bản nhận đơn",
    employeeId: "1141",
    seconds: "90",
    enteredAt: "2026-10-05T11:22:09",
    note: "Ưu tiên sản xuất",
  },
  {
    id: "5",
    code: "PD-11844",
    kind: "PD",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-04T14:18:33",
    note: "",
  },
  {
    id: "6",
    code: "CO-23877",
    kind: "CO",
    process: "Làm layout",
    employeeId: "304836",
    seconds: "120",
    enteredAt: "2026-10-04T08:05:12",
    note: "Đổi size",
  },
  {
    id: "1",
    code: "CO-24081",
    kind: "CO",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "45",
    enteredAt: "2026-10-06T09:12:04",
    note: "",
  },
  {
    id: "2",
    code: "CO-24092",
    kind: "CO",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-06T09:40:18",
    note: "Thiếu file in",
  },
  {
    id: "3",
    code: "PD-11820",
    kind: "PD",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "60",
    enteredAt: "2026-10-05T16:02:41",
    note: "",
  },
  {
    id: "4",
    code: "CO-23910",
    kind: "CO",
    process: "Xếp bản nhận đơn",
    employeeId: "1141",
    seconds: "90",
    enteredAt: "2026-10-05T11:22:09",
    note: "Ưu tiên sản xuất",
  },
  {
    id: "5",
    code: "PD-11844",
    kind: "PD",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-04T14:18:33",
    note: "",
  },
  {
    id: "6",
    code: "CO-23877",
    kind: "CO",
    process: "Làm layout",
    employeeId: "304836",
    seconds: "120",
    enteredAt: "2026-10-04T08:05:12",
    note: "Đổi size",
  },

  {
    id: "1",
    code: "CO-24081",
    kind: "CO",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "45",
    enteredAt: "2026-10-06T09:12:04",
    note: "",
  },
  {
    id: "2",
    code: "CO-24092",
    kind: "CO",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-06T09:40:18",
    note: "Thiếu file in",
  },
  {
    id: "3",
    code: "PD-11820",
    kind: "PD",
    process: "Làm đơn",
    employeeId: "169",
    seconds: "60",
    enteredAt: "2026-10-05T16:02:41",
    note: "",
  },
  {
    id: "4",
    code: "CO-23910",
    kind: "CO",
    process: "Xếp bản nhận đơn",
    employeeId: "1141",
    seconds: "90",
    enteredAt: "2026-10-05T11:22:09",
    note: "Ưu tiên sản xuất",
  },
  {
    id: "5",
    code: "PD-11844",
    kind: "PD",
    process: "Kiểm đơn",
    employeeId: "315",
    seconds: "30",
    enteredAt: "2026-10-04T14:18:33",
    note: "",
  },
  {
    id: "6",
    code: "CO-23877",
    kind: "CO",
    process: "Làm layout",
    employeeId: "304836",
    seconds: "120",
    enteredAt: "2026-10-04T08:05:12",
    note: "Đổi size",
  },

];

const EMPLOYEES = [
  { id: "169", name: "Nguyễn Thị Trúc" },
  { id: "315", name: "Trần Thị Kim Tuyến" },
  { id: "1141", name: "Bạch Hồng Vân" },
  { id: "1326", name: "Nguyễn Thị Thúy Vy" },
  { id: "1416", name: "Huỳnh Công Hậu" },
  { id: "1701", name: "Trần Mai Thuận" },
  { id: "1964", name: "Đặng Thị Hồng Linh" },
  { id: "2032", name: "Lê Thị Hồng Điệp" },
  { id: "2730", name: "Lê Thị Muội" },
  { id: "3415", name: "Dương Thúy Sinh" },
  { id: "4537", name: "Huỳnh Ngọc Kha" },
  { id: "4567", name: "Huỳnh Nguyễn Tường Vi" },
  { id: "4619", name: "Nguyễn Thị Minh Thư" },
  { id: "4661", name: "Trần Thị Bảo Trân" },
  { id: "4673", name: "Nguyễn Ngọc Ánh" },
  { id: "4683", name: "Nguyễn Thị Kiều Vy" },
  { id: "4719", name: "Nguyễn Thanh Huỳnh Trâm" },
  { id: "4848", name: "Nguyễn Thị Yến Nhi" },
  { id: "4922", name: "Nguyễn Thị Thúy Ngân" },
  { id: "304739", name: "Trương Thị Nhí" },
  { id: "304743", name: "Hồ Văn Mừng" },
  { id: "304772", name: "Nguyễn Ngọc Châu" },
  { id: "304788", name: "Lê Đoàn Thị Ly Băng" },
  { id: "304822", name: "Trần Ngọc Yến Vy" },
  { id: "304827", name: "Dương Tiến Phát" },
  { id: "304830", name: "Trần Thị Trúc My" },
  { id: "304836", name: "Nguyễn Vinh Quang" },
  { id: "304839", name: "Nguyễn Anh Thư" },
] as const;

const CARD_FILTERS = [
  { id: "", label: "Tất cả", caption: "Nhân viên" },
  ...EMPLOYEES.map((employee) => ({
    id: employee.id,
    label: employee.id,
    caption: "Số thẻ",
    name: employee.name,
  })),
];

const fieldClass =
  "h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]";

const COPY_COLUMNS = [
  { id: "code", label: "Mã" },
  { id: "process", label: "Công đoạn" },
  { id: "employeeId", label: "Mã NV" },
  { id: "seconds", label: "Giây" },
  { id: "enteredAt", label: "Thời gian" },
  { id: "note", label: "Ghi chú" },
] as const;

type CopyColumnId = (typeof COPY_COLUMNS)[number]["id"];

type Selection = {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
};

type GridAnchor = { row: number; col: number };

function rangeBounds(selection: Selection) {
  return {
    rowMin: Math.min(selection.startRow, selection.endRow),
    rowMax: Math.max(selection.startRow, selection.endRow),
    colMin: Math.min(selection.startCol, selection.endCol),
    colMax: Math.max(selection.startCol, selection.endCol),
  };
}

const tableFeatureSet = tableFeatures({});
const columnHelper = createColumnHelper<typeof tableFeatureSet, OrderRow>();

function cellText(row: OrderRow, columnId: CopyColumnId) {
  if (columnId === "enteredAt") return formatWhen(row.enteredAt);
  return row[columnId] || "";
}

function formatWhen(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function OrderEntryView() {
  const [query, setQuery] = useState("");
  const [process, setProcess] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cardId, setCardId] = useState("");
  const [selection, setSelection] = useState<Selection | null>(null);
  const anchorRef = useRef<GridAnchor | null>(null);
  const dragRef = useRef<GridAnchor | null>(null);
  const selectionRef = useRef<Selection | null>(null);
  const toggleRef = useRef(false);
  selectionRef.current = selection;
  const [menuId, setMenuId] = useState<string | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [editing, setEditing] = useState<OrderRow | null>(null);
  const [secondsOpen, setSecondsOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<OrderRow[] | null>(null);

  const rows = useMemo(() => {
    const terms = query
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase())
      .filter(Boolean);
    return SAMPLE.filter((row) => {
      if (process && row.process !== process) return false;
      const day = row.enteredAt.slice(0, 10);
      if (from && day < from) return false;
      if (to && day > to) return false;
      if (cardId && row.employeeId !== cardId) return false;
      if (terms.length === 0) return true;
      const haystack = `${row.code} ${row.employeeId} ${row.note} ${row.process}`.toLowerCase();
      return terms.some((term) => haystack.includes(term));
    });
  }, [query, process, from, to, cardId]);

  const processChips = [
    { id: "", label: "Tất cả" },
    ...PROCESSES.map((name) => ({ id: name, label: name })),
  ];

  function cellIsSelected(rowIndex: number, columnIndex: number) {
    const current = selectionRef.current;
    if (!current) return false;
    const bounds = rangeBounds(current);
    return (
      rowIndex >= bounds.rowMin &&
      rowIndex <= bounds.rowMax &&
      columnIndex >= bounds.colMin &&
      columnIndex <= bounds.colMax
    );
  }

  function selectWholeColumn(columnIndex: number) {
    if (!rows.length) return;
    const current = selectionRef.current;
    if (current) {
      const bounds = rangeBounds(current);
      const wholeColumn =
        bounds.colMin === columnIndex &&
        bounds.colMax === columnIndex &&
        bounds.rowMin === 0 &&
        bounds.rowMax === rows.length - 1;
      if (wholeColumn) {
        setSelection(null);
        anchorRef.current = null;
        return;
      }
    }
    anchorRef.current = { row: 0, col: columnIndex };
    setSelection({
      startRow: 0,
      endRow: rows.length - 1,
      startCol: columnIndex,
      endCol: columnIndex,
    });
  }

  function beginCellSelection(rowIndex: number, columnIndex: number, shiftKey: boolean) {
    if (shiftKey && anchorRef.current) {
      toggleRef.current = false;
      setSelection({
        startRow: anchorRef.current.row,
        startCol: anchorRef.current.col,
        endRow: rowIndex,
        endCol: columnIndex,
      });
      return;
    }
    if (cellIsSelected(rowIndex, columnIndex)) {
      dragRef.current = { row: rowIndex, col: columnIndex };
      toggleRef.current = true;
      return;
    }
    toggleRef.current = false;
    anchorRef.current = { row: rowIndex, col: columnIndex };
    dragRef.current = { row: rowIndex, col: columnIndex };
    setSelection({
      startRow: rowIndex,
      endRow: rowIndex,
      startCol: columnIndex,
      endCol: columnIndex,
    });
  }

  useEffect(() => {
    function onPointerMove(event: PointerEvent) {
      const origin = dragRef.current;
      if (!origin) return;
      const node = document.elementFromPoint(event.clientX, event.clientY);
      const cell = node?.closest("[data-grid-cell]");
      if (!(cell instanceof HTMLElement)) return;
      const rowIndex = Number(cell.dataset.rowIndex);
      const columnIndex = Number(cell.dataset.colIndex);
      if (Number.isNaN(rowIndex) || Number.isNaN(columnIndex)) return;
      if (toggleRef.current && rowIndex === origin.row && columnIndex === origin.col) return;
      toggleRef.current = false;
      anchorRef.current = origin;
      setSelection({
        startRow: origin.row,
        startCol: origin.col,
        endRow: rowIndex,
        endCol: columnIndex,
      });
    }

    function stopDrag() {
      const shouldClear = toggleRef.current;
      dragRef.current = null;
      toggleRef.current = false;
      if (shouldClear) {
        anchorRef.current = null;
        setSelection(null);
      }
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };
  }, []);

  function copyText() {
    if (!selection) return "";
    const { rowMin, rowMax, colMin, colMax } = rangeBounds(selection);
    const lines: string[] = [];
    for (let rowIndex = rowMin; rowIndex <= rowMax; rowIndex += 1) {
      const row = rows[rowIndex];
      if (!row) continue;
      const values: string[] = [];
      for (let columnIndex = colMin; columnIndex <= colMax; columnIndex += 1) {
        const column = COPY_COLUMNS[columnIndex];
        if (column) values.push(cellText(row, column.id));
      }
      lines.push(values.join("\t"));
    }
    return lines.join("\n");
  }

  async function copySelection() {
    const text = copyText();
    if (!text) return;
    await navigator.clipboard?.writeText(text);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "c") return;
      const active = document.activeElement;
      const tag = active?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        (active instanceof HTMLElement && active.isContentEditable)
      ) {
        return;
      }
      if (!selection) return;
      event.preventDefault();
      void copySelection();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (!selection) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-grid-cell], [data-grid-header], [data-selection-toolbar]")) return;
      anchorRef.current = null;
      setSelection(null);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [selection]);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        ...COPY_COLUMNS.map((column) =>
          columnHelper.accessor(column.id, {
            header: column.label,
            cell: (info) => {
              const value = cellText(info.row.original, column.id);
              if (column.id === "code") {
                return (
                  <span className="text-[15px] font-semibold tracking-tight text-[#171717]">
                    {value}
                  </span>
                );
              }
              if (column.id === "process") {
                return (
                  <span className="inline-flex rounded-md bg-[#e7f0fb] px-1.5 py-0.5 text-[11px] font-medium text-[#0b63ce]">
                    {value}
                  </span>
                );
              }
              if (column.id === "seconds" || column.id === "employeeId") {
                return (
                  <span className="text-[14px] font-medium tabular-nums text-[#171717]">
                    {value || "—"}
                  </span>
                );
              }
              return (
                <span className="text-[13px] text-[#5c5c5c]">{value || "—"}</span>
              );
            },
          }),
        ),
        columnHelper.display({
          id: "actions",
          header: () => "Thao tác",
          cell: (info) => {
            const row = info.row.original;
            return (
              <div className="relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Thao tác ${row.code}`}
                  aria-expanded={menuId === row.id}
                  onClick={(event) => {
                    event.stopPropagation();
                    setMenuId((current) => (current === row.id ? null : row.id));
                  }}
                >
                  <MoreHorizontalIcon />
                </Button>
                {menuId === row.id ? (
                  <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-border bg-popover p-1 text-sm shadow-lg">
                    <button
                      type="button"
                      className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-muted"
                      onClick={() => openEdit(row)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="block w-full rounded-md px-2 py-1.5 text-left text-destructive hover:bg-muted"
                      onClick={() => {
                        setMenuId(null);
                        setPendingDelete([row]);
                      }}
                    >
                      Xóa
                    </button>
                  </div>
                ) : null}
              </div>
            );
          },
        }),
      ]),
    [menuId],
  );

  const table = useTable({
    features: tableFeatureSet,
    columns,
    data: rows,
    getRowId: (row) => row.id,
  });

  const selectionBounds = selection ? rangeBounds(selection) : null;
  const selectedRowCount = selectionBounds
    ? selectionBounds.rowMax - selectionBounds.rowMin + 1
    : 0;
  const selectedColCount = selectionBounds
    ? selectionBounds.colMax - selectionBounds.colMin + 1
    : 0;

  function clearSelection() {
    setSelection(null);
    anchorRef.current = null;
  }

  function requestDeleteSelection() {
    if (!selectionBounds) return;
    const picked = rows.slice(selectionBounds.rowMin, selectionBounds.rowMax + 1);
    if (!picked.length) return;
    setPendingDelete(picked);
  }

  function openEdit(row: OrderRow) {
    setMenuId(null);
    setEntryOpen(false);
    setEditing(row);
  }

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0">
        <NavBar />
      </div>
      <div className="mx-auto flex mb-4 min-h-0 w-full max-w-[1760px] flex-1 flex-col px-4 pt-4 pb-7 md:px-5">
        <header className="flex shrink-0 flex-col gap-4 border-b border-[#ececec] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full border border-[#e6e6e6] bg-white text-[#171717]">
              <ClipboardListIcon className="size-4" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight">Quản lý đơn</h1>
              <p className="text-[13px] leading-5 text-[#737373]">
                Tìm kiếm, lọc và quản lý mã đơn CO
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {selectionBounds ? (
              <div data-selection-toolbar="" className="flex items-center gap-1">
                <span className="rounded-full bg-[#f3f3f3] px-3 py-1.5 text-[13px] font-medium text-[#3d3d3d] tabular-nums">
                  {selectedRowCount}×{selectedColCount}
                </span>
                <button
                  type="button"
                  className="h-9 rounded-lg px-3 text-[13px] text-[#171717] hover:bg-[#f3f3f3]"
                  onClick={() => void copySelection()}
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="h-9 rounded-lg px-3 text-[13px] text-[#171717] hover:bg-[#f3f3f3]"
                  onClick={clearSelection}
                >
                  Bỏ chọn
                </button>
                <button
                  type="button"
                  className="h-9 rounded-lg px-3 text-[13px] font-medium text-[#c45c26] hover:bg-[#fff4ee]"
                  onClick={requestDeleteSelection}
                >
                  Xóa đã chọn
                </button>
              </div>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] font-medium text-[#171717] shadow-none hover:bg-[#f3f3f3]"
              onClick={() => setSecondsOpen(true)}
            >
              Tùy chỉnh
            </Button>
            <Button
              type="button"
              className="h-9 rounded-lg bg-[#171717] px-3 text-[13px] font-medium text-white shadow-none hover:bg-black"
              onClick={() => {
                setEditing(null);
                setEntryOpen(true);
              }}
            >
              <PlusIcon />
              Nhập đơn
            </Button>
          </div>
        </header>

        <div className="mt-4 shrink-0">
          <ProcessChipRail options={processChips} value={process} onChange={setProcess} />
        </div>

        <div className="mt-4 grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] items-stretch gap-6 lg:grid-cols-[minmax(520px,680px)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
          <aside className="grid h-full min-h-0 grid-cols-1 gap-4 overflow-auto border-[#ececec] sm:grid-cols-[minmax(0,1fr)_minmax(240px,1fr)] lg:border-r lg:pr-5">
            <label className="flex h-full min-h-64 flex-col gap-2">
              <span className="text-[13px] font-medium text-[#171717]">Tìm kiếm</span>
              <textarea
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={"Mỗi dòng một giá trị\nMã CO, PD, NV, ghi chú"}
                spellCheck={false}
                className="h-full min-h-0 flex-1 resize-none rounded-lg border border-[#e6e6e6] bg-white px-3 py-2 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>

            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-3">
                <FilterGroup label="Từ ngày">
                  <Input
                    type="date"
                    value={from}
                    max={to || undefined}
                    onChange={(event) => setFrom(event.target.value)}
                    className={fieldClass}
                  />
                </FilterGroup>
                <FilterGroup label="Đến ngày">
                  <Input
                    type="date"
                    value={to}
                    min={from || undefined}
                    onChange={(event) => setTo(event.target.value)}
                    className={fieldClass}
                  />
                </FilterGroup>
              </div>

              <FilterGroup label="Số thẻ">
                <CoverflowDrag
                  items={CARD_FILTERS}
                  value={cardId}
                  onChange={setCardId}
                  ariaLabel="Lọc theo số thẻ"
                />
              </FilterGroup>

              <SloshGauge
                interactive
                showValue
                orientation="horizontal"
                className="w-full border border-[#e6e6e6] text-[#171717]"
                liquidColor="#171717"
                glassColor="#f3f3f3"
                width={280}
                height={72}
                radius={18}
                ticks={4}
                viscosity={0.8}
                tilt={0.45}
                splash={0.42}
                unit=" đơn"
                ariaLabel="Volume"
              />
            </div>
            {/* <Button
              type="button"
              variant="ghost"
              className="h-8 justify-start px-0 text-[13px] text-[#737373] hover:bg-transparent hover:text-[#171717]"
              onClick={() => {
                setQuery("");
                setProcess("");
                setFrom("");
                setTo("");
              }}
            >
              Xóa bộ lọc
            </Button> */}
          </aside>

          <section className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-220 border-collapse text-sm select-none">
                <thead className="sticky top-0 z-10 bg-white">
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id} className="border-b border-[#ececec] text-left text-[10px] font-medium tracking-[0.14em] text-[#8a8a8a] uppercase">
                      {group.headers.map((header) => {
                        const columnId = header.column.id;
                        const columnIndex = COPY_COLUMNS.findIndex((column) => column.id === columnId);
                        const bounds = selection ? rangeBounds(selection) : null;
                        const active =
                          bounds != null &&
                          columnIndex >= 0 &&
                          bounds.colMin === columnIndex &&
                          bounds.colMax === columnIndex &&
                          bounds.rowMin === 0 &&
                          bounds.rowMax === rows.length - 1;
                        return (
                          <th key={header.id} className="px-3 py-2.5 font-medium">
                            {columnIndex >= 0 ? (
                              <button
                                type="button"
                                data-grid-header=""
                                className={cn(
                                  "text-left uppercase hover:text-foreground",
                                  active && "text-foreground",
                                )}
                                onClick={() => selectWholeColumn(columnIndex)}
                              >
                                <table.FlexRender header={header} />
                              </button>
                            ) : (
                              <table.FlexRender header={header} />
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.length === 0 ? (
                    <tr>
                      <td colSpan={COPY_COLUMNS.length + 1} className="px-3 py-10 text-muted-foreground">
                        Không có đơn khớp bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    table.getRowModel().rows.map((row, rowIndex) => (
                      <tr key={row.id} className="border-b border-[#f0f0f0] last:border-0">
                        {row.getAllCells().map((cell) => {
                          const columnId = cell.column.id;
                          const columnIndex = COPY_COLUMNS.findIndex((column) => column.id === columnId);
                          const bounds = selection ? rangeBounds(selection) : null;
                          const picked =
                            bounds != null &&
                            columnIndex >= 0 &&
                            rowIndex >= bounds.rowMin &&
                            rowIndex <= bounds.rowMax &&
                            columnIndex >= bounds.colMin &&
                            columnIndex <= bounds.colMax;
                          return (
                            <td
                              key={cell.id}
                              data-grid-cell={columnIndex >= 0 ? "" : undefined}
                              data-row-index={columnIndex >= 0 ? rowIndex : undefined}
                              data-col-index={columnIndex >= 0 ? columnIndex : undefined}
                              onPointerDown={
                                columnIndex >= 0
                                  ? (event) => {
                                    if (event.button !== 0) return;
                                    event.preventDefault();
                                    beginCellSelection(rowIndex, columnIndex, event.shiftKey);
                                  }
                                  : undefined
                              }
                              className={cn(
                                "px-3 py-4 align-middle",
                                columnIndex >= 0 && "cursor-cell",
                                picked && "bg-[#e8f1fb]",
                              )}
                            >
                              <table.FlexRender cell={cell} />
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-7 items-center justify-end gap-4 border-t border-[#e2e2e2] bg-white px-4 text-[12px] text-[#3d3d3d]">
        {selectedRowCount > 0 ? <span>{selectedRowCount} hàng</span> : null}
        <span>{rows.length} đơn</span>
      </div>

      {entryOpen || editing ? (
        <EntryDialog
          order={editing}
          onClose={() => {
            setEntryOpen(false);
            setEditing(null);
          }}
        />
      ) : null}
      {secondsOpen ? <SecondsDialog onClose={() => setSecondsOpen(false)} /> : null}
      {pendingDelete ? (
        <ConfirmDialog
          rows={pendingDelete}
          onClose={() => setPendingDelete(null)}
        />
      ) : null}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-medium text-[#171717]">{label}</p>
      {children}
    </div>
  );
}

function EntryDialog({
  order,
  onClose,
}: {
  order: OrderRow | null;
  onClose: () => void;
}) {
  const [process, setProcess] = useState(order?.process ?? "");
  const [codes, setCodes] = useState(order?.code ?? "");
  const [note, setNote] = useState(order?.note ?? "");
  const [seconds, setSeconds] = useState(order?.seconds ?? "");
  const stageId = stageIdForLabel(process);

  return (
    <Overlay onClose={onClose} title={order ? "Sửa đơn" : "Nhập đơn"}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <label className="flex flex-col gap-2 text-sm">
          Công đoạn
          <select
            value={process}
            onChange={(event) => {
              const next = event.target.value;
              setProcess(next);
              if (next !== process) setCodes("");
            }}
            className={cn(fieldClass, "bg-background")}
          >
            <option value="">Chọn công đoạn</option>
            {PROCESSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        {stageId ? (
          <EntryFields
            stageId={stageId}
            mode={order ? "edit" : "create"}
            code={codes}
            note={note}
            seconds={seconds}
            onCode={setCodes}
            onNote={setNote}
            onSeconds={setSeconds}
          />
        ) : (
          <p className="text-[13px] text-[#737373]">Chọn công đoạn để nhập số liệu.</p>
        )}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit">Lưu</Button>
        </div>
      </form>
    </Overlay>
  );
}

function SecondsDialog({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(PROCESSES.map((item) => [item, "30"])),
  );

  return (
    <Overlay onClose={onClose} title="Tùy chỉnh giây">
      <form
        className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto pr-1"
        onSubmit={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        {PROCESSES.map((item) => (
          <label key={item} className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3 text-sm">
            <span className="truncate">{item}</span>
            <Input
              value={values[item]}
              inputMode="numeric"
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [item]: event.target.value.replace(/\D/g, ""),
                }))
              }
              className={fieldClass}
            />
          </label>
        ))}
        <div className="sticky bottom-0 flex justify-end gap-2 bg-popover pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit">Lưu</Button>
        </div>
      </form>
    </Overlay>
  );
}

function ConfirmDialog({
  rows,
  onClose,
}: {
  rows: OrderRow[];
  onClose: () => void;
}) {
  const label =
    rows.length === 1
      ? `Xóa đơn ${rows[0]?.code}? Thao tác này không hoàn tác được.`
      : `Xóa ${rows.length} đơn đã chọn? Thao tác này không hoàn tác được.`;

  return (
    <Overlay onClose={onClose} title="Xóa đơn hàng">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Hủy
        </Button>
        <Button type="button" variant="destructive" onClick={onClose}>
          Xóa
        </Button>
      </div>
    </Overlay>
  );
}

function Overlay({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg rounded-2xl border border-border bg-popover p-5 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
