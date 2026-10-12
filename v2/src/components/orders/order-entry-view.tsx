"use client";

import { useMemo, useRef, useState } from "react";
import {
  ClipboardListIcon,
  CopyIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  IdCardIcon,
  MoreHorizontalIcon,
  PlusIcon,
} from "lucide-react";
import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { DataTable, type DataColumn, type DataTableHandle, type DataTableSelection } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProcessChipRail } from "@/components/orders/process-chip-rail";
import { cn } from "@/lib/utils";
import { EMPLOYEES } from "@/data/employees";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { EntryFields } from "@/components/orders/entry/entry-fields";
import { PROCESSES, stageIdForLabel } from "@/components/orders/entry/stages";
import { LiquidTabs } from "@/components/ovio/liquid-tabs/liquid-tabs";
import { AiCopyButton, type AiTarget } from "@/components/ai-copy-button";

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

const CARD_IDS = EMPLOYEES.map((employee) => employee.id);

function cardLabel(id: string) {
  const employee = EMPLOYEES.find((item) => item.id === id);
  return employee ? `${employee.id} ${employee.name}` : id;
}

const PAGE_SIZES = [50, 100, 200, 300] as const;

const EXPORT_TARGETS: AiTarget[] = [
  { id: "csv", label: "CSV", icon: <FileTextIcon />, action: () => { } },
  { id: "excel", label: "Excel", icon: <FileSpreadsheetIcon />, action: () => { } },
];

const fieldClass =
  "h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]";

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
  const [cardIds, setCardIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(50);
  const cardAnchor = useComboboxAnchor();
  const tableRef = useRef<DataTableHandle<OrderRow>>(null);
  const [selectionSummary, setSelectionSummary] = useState<DataTableSelection | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [editing, setEditing] = useState<OrderRow | null>(null);
  const [secondsOpen, setSecondsOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<OrderRow[] | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);

  const matched = useMemo(() => {
    const terms = query
      .split(/\r?\n/)
      .map((line) => line.trim().toLowerCase())
      .filter(Boolean);
    return SAMPLE.filter((row) => {
      if (process && row.process !== process) return false;
      const day = row.enteredAt.slice(0, 10);
      if (from && day < from) return false;
      if (to && day > to) return false;
      if (cardIds.length > 0 && !cardIds.includes(row.employeeId)) return false;
      if (terms.length === 0) return true;
      const haystack = `${row.code} ${row.employeeId} ${row.note} ${row.process}`.toLowerCase();
      return terms.some((term) => haystack.includes(term));
    });
  }, [query, process, from, to, cardIds]);

  const rows = useMemo(() => matched.slice(0, pageSize), [matched, pageSize]);

  const allCodes = useMemo(
    () => matched.map((row) => row.code).filter(Boolean),
    [matched],
  );

  const allCards = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const row of matched) {
      if (!row.employeeId || seen.has(row.employeeId)) continue;
      seen.add(row.employeeId);
      ids.push(row.employeeId);
    }
    return ids;
  }, [matched]);

  const processChips = [
    { id: "", label: "Tất cả" },
    ...PROCESSES.map((name) => ({ id: name, label: name })),
  ];

  const filtersActive =
    query !== "" ||
    process !== "" ||
    from !== "" ||
    to !== "" ||
    cardIds.length > 0 ||
    pageSize !== 50;

  function clearFilters() {
    setQuery("");
    setProcess("");
    setFrom("");
    setTo("");
    setCardIds([]);
    setPageSize(50);
    tableRef.current?.clear();
  }

  function openEdit(row: OrderRow) {
    setMenuId(null);
    setEntryOpen(false);
    setEditing(row);
  }

  const columns = useMemo<DataColumn<OrderRow>[]>(
    () => [
      {
        id: "code",
        header: "Mã",
        copyValue: (row) => row.code,
        cell: (row) => (
          <span className="text-[15px] font-semibold tracking-tight text-[#171717]">{row.code}</span>
        ),
      },
      {
        id: "process",
        header: "Công đoạn",
        copyValue: (row) => row.process,
        cell: (row) => (
          <span className="inline-flex rounded-md bg-[#e7f0fb] px-1.5 py-0.5 text-[11px] font-medium text-[#0b63ce]">
            {row.process}
          </span>
        ),
      },
      {
        id: "employeeId",
        header: "Mã NV",
        copyValue: (row) => row.employeeId,
        cell: (row) => (
          <span className="text-[14px] font-medium tabular-nums text-[#171717]">{row.employeeId}</span>
        ),
      },
      {
        id: "seconds",
        header: "Giây",
        copyValue: (row) => row.seconds,
        cell: (row) => (
          <span className="text-[14px] font-medium tabular-nums text-[#171717]">{row.seconds || "—"}</span>
        ),
      },
      {
        id: "enteredAt",
        header: "Thời gian",
        copyValue: (row) => formatWhen(row.enteredAt),
        cell: (row) => (
          <span className="text-[13px] text-[#5c5c5c]">{formatWhen(row.enteredAt)}</span>
        ),
      },
      {
        id: "note",
        header: "Ghi chú",
        copyValue: (row) => row.note,
        cell: (row) => (
          <span className="text-[13px] text-[#5c5c5c]">{row.note || "—"}</span>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: (row) => (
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
        ),
      },
    ],
    [menuId],
  );

  function requestDeleteSelection() {
    const picked = tableRef.current?.selectedRows() ?? [];
    if (!picked.length) return;
    setPendingDelete(picked);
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
            {selectionSummary ? (
              <div data-selection-toolbar="" className="flex items-center gap-1">
                <span className="rounded-full bg-[#f3f3f3] px-3 py-1.5 text-[13px] font-medium text-[#3d3d3d] tabular-nums">
                  {selectionSummary.rowCount}×{selectionSummary.columnCount}
                </span>
                <button
                  type="button"
                  className="h-9 rounded-lg px-3 text-[13px] text-[#171717] hover:bg-[#f3f3f3]"
                  onClick={() => void tableRef.current?.copy()}
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="h-9 rounded-lg px-3 text-[13px] text-[#171717] hover:bg-[#f3f3f3]"
                  onClick={() => tableRef.current?.clear()}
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

            <div className="flex h-full min-h-0 flex-col gap-5">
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
                <Combobox
                  items={CARD_IDS}
                  multiple
                  value={cardIds}
                  onValueChange={setCardIds}
                  itemToStringLabel={cardLabel}
                >
                  <ComboboxChips
                    ref={cardAnchor}
                    className="w-full min-h-10 border-[#e6e6e6] bg-white pr-1"
                  >
                    <ComboboxValue>
                      {cardIds.map((id) => (
                        <ComboboxChip key={id} className="tabular-nums">
                          {id}
                        </ComboboxChip>
                      ))}
                    </ComboboxValue>
                    <ComboboxChipsInput
                      placeholder={cardIds.length ? "" : "Chọn số thẻ"}
                      aria-label="Lọc theo số thẻ"
                    />
                    <ComboboxClear aria-label="Xóa số thẻ đã chọn" />
                  </ComboboxChips>
                  <ComboboxContent anchor={cardAnchor}>
                    <ComboboxEmpty>Không có số thẻ khớp.</ComboboxEmpty>
                    <ComboboxList>
                      {(id: string) => {
                        const employee = EMPLOYEES.find((item) => item.id === id);
                        return (
                          <ComboboxItem key={id} value={id}>
                            <span className="font-medium tabular-nums">{id}</span>
                            <span className="text-[#737373]">{employee?.name}</span>
                          </ComboboxItem>
                        );
                      }}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </FilterGroup>

              <FilterGroup label="Số lượng">
                <LiquidTabs
                  tabs={PAGE_SIZES.map(String)}
                  value={PAGE_SIZES.indexOf(pageSize)}
                  variant="toy"
                  onValueChange={(index) => {
                    const next = PAGE_SIZES[index];
                    if (next === undefined || next === pageSize) return;
                    setPageSize(next);
                    tableRef.current?.clear();
                  }}
                  label="Số lượng hàng"
                  className="gap-0 overflow-x-hidden"
                />
              </FilterGroup>

              {rows.length > 0 ? (
                <section className="flex min-h-0 flex-1 flex-col gap-2 rounded-lg border border-[#e6e6e6] bg-white p-3">
                  <p className="text-[13px] font-medium text-[#171717]">Hành động</p>
                  <button
                    type="button"
                    className="h-9 w-full rounded-lg border border-[#e6e6e6] bg-white px-3 text-left text-[13px] font-medium text-[#171717] hover:bg-[#f3f3f3]"
                    onClick={() => setCopyOpen(true)}
                  >
                    Copy dữ liệu
                  </button>
                  <AiCopyButton
                    value=""
                    label="Xuất dữ liệu"
                    icon={<DownloadIcon />}
                    primaryCopies={false}
                    variant="outline"
                    size="lg"
                    className="w-full rounded-lg border-[#e6e6e6] bg-white text-[#171717] shadow-none [&>button:first-child]:min-w-0 [&>button:first-child]:flex-1 [&>button:first-child]:justify-center"
                    targets={EXPORT_TARGETS}
                  />
                </section>
              ) : null}

              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-9 w-full rounded-lg border-[#e6e6e6] bg-white text-[13px] font-medium text-[#171717] shadow-none hover:bg-[#f3f3f3]",
                  rows.length === 0 && "mt-auto",
                )}
                disabled={!filtersActive}
                onClick={clearFilters}
              >
                Xóa bộ lọc
              </Button>
            </div>
          </aside>

          <DataTable
            ref={tableRef}
            data={rows}
            columns={columns}
            getRowId={(row) => row.id}
            empty="Không có đơn khớp bộ lọc."
            onSelectionChange={setSelectionSummary}
          />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-7 items-center justify-end gap-4 border-t border-[#e2e2e2] bg-white px-4 text-[12px] text-[#3d3d3d]">
        {selectionSummary ? <span>{selectionSummary.rowCount} hàng</span> : null}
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
      {copyOpen ? (
        <CopyDataDialog
          codes={allCodes}
          cards={allCards}
          onClose={() => setCopyOpen(false)}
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

function CopyDataDialog({
  codes,
  cards,
  onClose,
}: {
  codes: string[];
  cards: string[];
  onClose: () => void;
}) {
  const [kind, setKind] = useState<"codes" | "cards">("codes");
  const lines = kind === "codes" ? codes : cards;
  const targets = useMemo<AiTarget[]>(
    () => [
      {
        id: "codes",
        label: "Toàn bộ mã",
        icon: <CopyIcon />,
        action: () => setKind("codes"),
      },
      {
        id: "cards",
        label: "Toàn bộ số thẻ",
        icon: <IdCardIcon />,
        action: () => setKind("cards"),
      },
    ],
    [],
  );

  const title = kind === "codes" ? "Toàn bộ mã" : "Toàn bộ số thẻ";

  return (
    <Overlay onClose={onClose} title={title}>
      <p className="mb-2 text-[13px] text-[#737373]">{lines.length} dòng</p>
      <textarea
        readOnly
        value={lines.join("\n")}
        aria-label={title}
        className="h-64 w-full resize-none rounded-lg border border-[#e6e6e6] bg-white px-3 py-2 font-mono text-[13px] leading-6 text-[#171717] tabular-nums outline-none"
      />
      <div className="mt-4 flex justify-end">
        <AiCopyButton
          key={kind}
          value={lines.join("\n")}
          label={kind === "codes" ? "Copy toàn bộ mã" : "Copy toàn bộ số thẻ"}
          variant="outline"
          size="lg"
          className="rounded-lg border-[#e6e6e6] bg-white text-[#171717] shadow-none"
          targets={targets}
        />
      </div>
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
