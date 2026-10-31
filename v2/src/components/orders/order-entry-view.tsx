"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardListIcon, CopyIcon, DownloadIcon, FileSpreadsheetIcon, FileTextIcon, IdCardIcon, PlusIcon, } from "lucide-react";
import { BaseDialog } from "@/components/base-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataTable, type DataColumn, type DataTableHandle, type DataTableSelection } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProcessChipRail } from "@/components/orders/process-chip-rail";
import { cn } from "@/lib/utils";
import type { OrderEntryViewProps, OrderProcessOption, OrderRow } from "@/types/order-entry-view";
import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxClear, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor, } from "@/components/ui/combobox";
import { EntryFields } from "@/components/orders/entry/entry-fields";
import { EntryPreviewDialog } from "@/components/orders/entry-preview-dialog";
import { OrderAddUptime } from "@/components/orders/order-add-uptime";
import { LiquidTabs } from "@/components/ovio/liquid-tabs/liquid-tabs";
import { AiCopyButton, type AiTarget } from "@/components/ai-copy-button";
import { Pagination } from "@/components/interior/pagination";
import { createOrder, createOrderNote, deleteOrderNote, deleteOrders, loadOrders, updateOrderNote } from "@/lib/order-api";
import { previewProcessCodes, processCodeMessage, processCodeRule, storedProcessCode } from "@/lib/process-codes";
import { saveProcessSeconds } from "@/lib/process-api";
import { sileo, Toaster } from "sileo";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { CommentThread, type CommentThreadEvent, type ThreadComment } from "@/components/arc/comment-thread/comment-thread";
import type { OrderNote } from "@/types/order-notes";
import type { OrderAddFailure } from "@/types/orders";

function noteAvatar(name: string) {
  return "https://api.dicebear.com/10.x/lorelei/svg?seed=" + name;
}

function noteAvatars(notes: OrderNote[]) {
  const seen = new Set<string>();
  const avatars: { src: string; label: string }[] = [];
  for (const note of notes) {
    if (seen.has(note.employeeId)) continue;
    seen.add(note.employeeId);
    avatars.push({ src: noteAvatar(note.employeeName), label: note.employeeName });
  }
  return avatars;
}

function toThreadComment(note: OrderNote): ThreadComment {
  return {
    id: note.id,
    author: {
      id: note.employeeId,
      name: note.employeeName,
      avatar: noteAvatar(note.employeeName),
    },
    body: note.body,
    createdAt: formatWhen(note.createdAt),
  };
}

function notesFromComments(comments: ThreadComment[], previous: OrderNote[]) {
  return comments.filter((comment) => !comment.deleted).map((comment) => {
    const existing = previous.find((note) => note.id === comment.id);
    return {
      id: comment.id,
      employeeId: comment.author.id,
      employeeName: comment.author.name,
      body: comment.body,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
  });
}

const PAGE_SIZES = [50, 100, 200, 300] as const;

const EXPORT_TARGETS: AiTarget[] = [
  { id: "csv", label: "CSV", icon: <FileTextIcon />, action: () => { } },
  { id: "excel", label: "Excel", icon: <FileSpreadsheetIcon />, action: () => { } },
];

const fieldClass = "h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]";

function formatWhen(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const failureColumns: DataColumn<OrderAddFailure>[] = [
  {
    id: "code",
    header: "Dữ liệu",
    copyValue: (row) => row.code,
    cell: (row) => <span className="text-[15px] font-semibold tracking-tight text-red-600">{row.code}</span>,
  },
  {
    id: "message",
    header: "Nguyên nhân",
    copyValue: (row) => row.message,
    cell: (row) => <span className="text-[13px] text-red-600">{row.message}</span>,
  },
];

export function OrderEntryView({
  cards,
  processes,
  orders,
  pageCount: initialPageCount,
  canManage,
  accountId,
}: OrderEntryViewProps) {
  function cardLabel(id: string) {
    const employee = cards.find((item) => item.id === id);
    return employee ? `${employee.id} ${employee.name}` : id;
  }

  function canChangeOrder(row: OrderRow) {
    return canManage || (accountId != null && row.employeeId === accountId);
  }

  const [query, setQuery] = useState("");
  const [process, setProcess] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cardIds, setCardIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(50);
  const cardAnchor = useComboboxAnchor();
  const tableRef = useRef<DataTableHandle<OrderRow>>(null);
  const [selectionSummary, setSelectionSummary] = useState<DataTableSelection | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [secondsOpen, setSecondsOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<OrderRow[] | null>(null);
  const [detail, setDetail] = useState<OrderRow | null>(null);
  const [addFailures, setAddFailures] = useState<OrderAddFailure[] | null>(null);

  function startAdd(nextCodes: string[], processId: number, note: string) {
    const runId = crypto.randomUUID();
    let barsId = "";
    // sileo.promise luôn gắn state "loading" cho tới khi promise xong, và
    // toast loading không nở description. Bar nằm ở toast info để mở ngay.
    barsId = sileo.info({
      title: "Đang thêm đơn",
      position: "top-center",
      duration: 120000,
      autopilot: { expand: 0, collapse: 120000 },
      description: (
        <OrderAddUptime
          runId={runId}
          codes={nextCodes}
          onAdd={async (code) => {
            if (!processCodeRule(processId)?.store) {
              await createOrder({ code, processId, note });
              return;
            }
            const createdAt = new Date();
            const first = storedProcessCode(processId, code, createdAt);
            if (!first) throw new Error(processCodeMessage(processId));
            try {
              await createOrder({ code: first, processId, note });
            } catch (reason) {
              if (!(reason instanceof Error) || reason.message !== "Mã đơn đã tồn tại.") throw reason;
              const second = storedProcessCode(processId, code, createdAt);
              if (!second) throw reason;
              await createOrder({ code: second, processId, note });
            }
          }}
          onDone={(failed) => {
            void loadPage(1);
            if (failed.length === 0) {
              sileo.success({
                title: "Đã thêm đơn.",
                description: `${nextCodes.length} mã`,
                duration: 3000,
                autopilot: { expand: 0, collapse: 3000 },
              });
              return;
            }
            sileo.dismiss(barsId);
            tableRef.current?.clear();
            setAddFailures(failed);
          }}
        />
      ),
    });
  }
  const [copyOpen, setCopyOpen] = useState(false);
  const [orderRows, setOrderRows] = useState(orders);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(initialPageCount);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const requestSeq = useRef(0);

  const processChips = [{ id: "", label: "Tất cả" }, ...processes.map((item) => ({ id: item.id, label: item.name })),];

  function clearFilters() {
    setQuery("");
    setProcess("");
    setFrom("");
    setTo("");
    setCardIds([]);
    setPageSize(50);
  }

  async function loadPage(nextPage: number) {
    const seq = requestSeq.current + 1;
    requestSeq.current = seq;
    const processId = Number(process);
    setLoading(true);
    setLoadError("");
    try {
      const result = await loadOrders({
        query,
        processId: Number.isInteger(processId) && processId > 0 ? processId : null,
        from,
        to,
        employeeIds: cardIds.map(Number).filter((value) => Number.isInteger(value) && value > 0),
        page: nextPage,
        limit: pageSize,
      });
      if (seq !== requestSeq.current) return;
      setOrderRows(result.items);
      setPage(result.page);
      setPageCount(result.pageCount);
      tableRef.current?.clear();
    } catch (reason) {
      if (seq !== requestSeq.current) return;
      setLoadError(reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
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
        copyValue: (row) => row.notes.map((note) => note.body).join("\n"),
        cell: (row) => {
          const avatars = noteAvatars(row.notes);
          return (
            <div className="flex h-9 items-center">
              {avatars.length > 0 ? (
                <AvatarGroup avatars={avatars} maxVisible={4} size={36} overlap={12} />
              ) : null}
            </div>
          );
        },
      },
    ],
    [],
  );

  function requestDeleteSelection() {
    const picked = tableRef.current?.selectedRows() ?? [];
    if (!picked.length) return;
    if (!canManage && picked.some((row) => !canChangeOrder(row))) {
      sileo.error({
        title: "Không xóa được",
        description: "Trong các đơn đã chọn có đơn không thuộc số thẻ của bạn.",
      });
      return;
    }
    setPendingDelete(picked);
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <Toaster position="top-center" theme="light" options={{ duration: 3000 }} />
      <div className="mx-auto flex mb-4 h-full min-h-0 w-full max-w-[1760px] flex-1 flex-col overflow-hidden px-4 pt-4 pb-7 md:px-5">
        <header className="flex shrink-0 flex-col gap-4 border-b border-[#ececec] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full border border-[#e6e6e6] bg-white text-[#171717]">
              <ClipboardListIcon className="size-4" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight">Quản lý đơn</h1>
              <p className="text-[13px] leading-5 text-[#737373]">
                Tìm kiếm, lọc và quản lý mã đơn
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
                  className="h-9 rounded-lg px-3 text-[13px] font-medium text-red-500 hover:bg-[#fff4ee]"
                  onClick={requestDeleteSelection}
                >
                  Xóa đã chọn
                </button>
              </div>
            ) : null}
            {canManage ? (
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] font-medium text-[#171717] shadow-none hover:bg-[#f3f3f3]"
                onClick={() => setSecondsOpen(true)}
              >
                Tùy chỉnh
              </Button>
            ) : null}
            <Button
              type="button"
              className="h-9 rounded-lg bg-[#171717] px-3 text-[13px] font-medium text-white shadow-none hover:bg-black"
              onClick={() => setEntryOpen(true)}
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
          <aside className="grid h-full min-h-0 grid-cols-1 gap-4 overflow-hidden border-[#ececec] sm:grid-cols-[minmax(0,1fr)_minmax(240px,1fr)] lg:border-r lg:pr-5">
            <label className="flex h-full min-h-64 flex-col gap-2">
              <span className="text-[13px] font-medium text-[#171717]">Tìm kiếm</span>
              <textarea
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={"Mỗi dòng một giá trị\nMã, số thẻ, ghi chú"}
                spellCheck={false}
                className="h-full min-h-0 flex-1 resize-none rounded-lg border border-[#e6e6e6] bg-white px-3 py-2 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50"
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
                  items={cards.map((card) => card.id)}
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
                        const employee = cards.find((item) => item.id === id);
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

              {orderRows.length > 0 ? (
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

              {loadError ? <p className="text-[13px] text-destructive">{loadError}</p> : null}
              <div className={cn("flex shrink-0 gap-2 overflow-hidden", orderRows.length === 0 && "mt-auto")}>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 flex-1 rounded-lg border-[#e6e6e6] bg-white text-[13px] font-medium text-[#171717] shadow-none hover:bg-[#f3f3f3]"
                  disabled={loading}
                  onClick={() => void loadPage(1)}
                >
                  {loading ? "Đang tìm kiếm" : "Tìm kiếm"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 flex-1 rounded-lg border-red-500 bg-white text-[13px] font-medium text-red-500 shadow-none hover:bg-red-50 hover:text-red-500 disabled:opacity-100"
                  disabled={!(query !== "" || process !== "" || from !== "" || to !== "" || cardIds.length > 0 || pageSize !== 50)}
                  onClick={clearFilters}
                >
                  Xóa bộ lọc
                </Button>
              </div>
            </div>
          </aside>

          <div className="flex h-full min-h-0 min-w-0">
            <DataTable
              ref={tableRef}
              data={orderRows}
              columns={columns}
              getRowId={(row) => row.id}
              empty="Dữ liệu rỗng."
              loading={loading}
              onSelectionChange={setSelectionSummary}
              onRowDoubleClick={setDetail}
              className="min-w-0 flex-1"
            />
            <Pagination
              count={pageCount}
              page={page}
              siblings={8}
              boundaries={1}
              orientation="vertical"
              label="Phân trang"
              className="ml-2"
              onPageChange={(next) => void loadPage(next)}
            />
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-7 items-center justify-end gap-4 border-t border-[#e2e2e2] bg-white px-4 text-[12px] text-[#3d3d3d]">
        {selectionSummary ? <span>{selectionSummary.rowCount} hàng</span> : null}
        <span>{orderRows.length} đơn</span>
      </div>

      {detail ? (
        <OrderDetailDialog
          row={detail}
          allowed={canChangeOrder(detail)}
          currentUser={currentCommentUser(cards, accountId)}
          people={cards.map((card) => ({
            id: card.id,
            name: card.name,
            avatar: noteAvatar(card.name),
          }))}
          onNotesChange={(notes) => {
            setOrderRows((current) => current.map((item) => (sameOrder(item, detail) ? { ...item, notes } : item)));
            setDetail((current) => (current && sameOrder(current, detail) ? { ...current, notes } : current));
          }}
          onClose={() => setDetail(null)}
          onDelete={() => {
            setPendingDelete([detail]);
            setDetail(null);
          }}
        />
      ) : null}
      {entryOpen ? (
        <EntryDialog
          processes={processes}
          onClose={() => setEntryOpen(false)}
          onAddOrders={startAdd}
          onOrderAdded={() => void loadPage(1)}
        />
      ) : null}
      {canManage && secondsOpen ? (
        <SecondsDialog
          processes={processes}
          onClose={() => setSecondsOpen(false)}
          onSaved={() => loadPage(page)}
        />
      ) : null}
      {pendingDelete ? (
        <ConfirmDialog
          title="Xóa đơn hàng"
          description={
            pendingDelete.length === 1
              ? `Xóa đơn ${pendingDelete[0]?.code}? Thao tác này không hoàn tác được.`
              : `Xóa ${pendingDelete.length} đơn đã chọn? Thao tác này không hoàn tác được.`
          }
          onClose={() => setPendingDelete(null)}
          onConfirm={async () => {
            const rows = pendingDelete ?? [];
            try {
              const message = await deleteOrders(rows.map((row) => ({ code: row.code, processId: Number(row.processId) })));
              sileo.success({ title: message, description: rows.map((row) => row.code).join(", ") });
              setPendingDelete(null);
              await loadPage(page);
            } catch (reason) {
              sileo.error({
                title: "Không xóa được",
                description: reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra",
              });
              throw reason;
            }
          }}
        />
      ) : null}
      {copyOpen ? <CopyDataDialog onClose={() => setCopyOpen(false)} /> : null}
      {addFailures ? (
        <BaseDialog title="Mã chưa thêm được" onClose={() => setAddFailures(null)} panelClassName="max-w-3xl">
          <div className="h-[min(24rem,50vh)] min-h-0 overflow-hidden rounded-xl border border-[#ececec]">
            <DataTable
              data={addFailures}
              columns={failureColumns}
              getRowId={(row) => `${row.code}\n${row.message}`}
              empty="Không có mã lỗi."
              tableClassName="min-w-full"
              className="h-full min-w-0"
            />
          </div>
          <div className="mt-6 flex justify-end">
            <Button type="button" onClick={() => setAddFailures(null)}>
              Đóng
            </Button>
          </div>
        </BaseDialog>
      ) : null}
    </div>
  );
}


function sameOrder(left: OrderRow, right: OrderRow) {
  return left.code === right.code && left.processId === right.processId;
}

function currentCommentUser(cards: OrderEntryViewProps["cards"], accountId: string | null) {
  const account = cards.find((item) => item.id === accountId);
  const name = account?.name ?? "Bạn";
  return {
    id: accountId ?? "guest",
    name,
    avatar: noteAvatar(name),
  };
}

const COMMENT_LABELS = {
  thread: "Ghi chú",
  commentCount: (count: number) => `${count} ghi chú`,
  peopleCount: (count: number) => `${count} người`,
  resolve: "Xong",
  resolved: "Đã xong",
  reopen: "Mở lại",
  empty: "Chưa có ghi chú.",
  reply: "Trả lời",
  edit: "Sửa",
  delete: "Xóa",
  cancel: "Hủy",
  send: "Gửi",
  save: "Lưu",
  editComment: "Sửa ghi chú",
  edited: "đã sửa",
  deleteConfirm: "Xóa ghi chú này?",
  deletedText: "Ghi chú đã được xóa",
  deletedComment: "Ghi chú đã xóa",
  replyingTo: (name: string) => `Trả lời ${name}`,
  cancelReply: "Hủy trả lời",
  showReplies: (count: number) => `Hiện ${count} trả lời`,
  hideReplies: "Ẩn trả lời",
  addReaction: "Thêm cảm xúc",
  closeReactions: "Đóng",
  reactions: "Cảm xúc",
  reactWith: (emoji: string) => `Thả ${emoji}`,
  reactionCount: (emoji: string, count: number) => `${emoji} ${count}`,
  mentions: "Người",
};

function OrderDetailDialog({
  row,
  allowed,
  currentUser,
  people,
  onNotesChange,
  onClose,
  onDelete,
}: {
  row: OrderRow;
  allowed: boolean;
  currentUser: { id: string; name: string; avatar: string };
  people: { id: string; name: string; avatar: string }[];
  onNotesChange: (notes: OrderNote[]) => void;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [comments, setComments] = useState(() => row.notes.map(toThreadComment));

  async function onCommentsChange(next: ThreadComment[], event: CommentThreadEvent) {
    const previous = comments;
    setComments(next);
    try {
      if (event.type === "reply") {
        const saved = await createOrderNote(row.code, Number(row.processId), event.comment.body);
        const merged = next.map((item) => (item.id === event.comment.id ? toThreadComment(saved.note) : item));
        setComments(merged);
        onNotesChange(notesFromComments(merged, row.notes));
        sileo.success({ title: saved.message, description: row.code });
        return;
      }
      if (event.type === "edit") {
        const saved = await updateOrderNote(row.code, Number(row.processId), event.id, event.body);
        const merged = next.map((item) => (item.id === event.id ? { ...item, body: saved.note.body } : item));
        setComments(merged);
        onNotesChange(notesFromComments(merged, row.notes));
        sileo.success({ title: saved.message, description: row.code });
        return;
      }
      if (event.type === "delete") {
        const message = await deleteOrderNote(row.code, Number(row.processId), event.id);
        onNotesChange(notesFromComments(next, row.notes));
        sileo.success({ title: message, description: row.code });
      }
    } catch (reason) {
      setComments(previous);
      const message = reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra";
      sileo.error({
        title: event.type === "delete" ? "Không xóa được" : "Không lưu được",
        description: message,
      });
    }
  }

  return (
    <BaseDialog title={row.code} onClose={onClose} panelClassName="flex max-h-[85vh] max-w-xl flex-col overflow-y-auto">
      <dl className="grid grid-cols-[7rem_1fr] gap-y-2 text-[13px]">
        <dt className="text-[#737373]">Công đoạn</dt>
        <dd className="text-[#171717]">{row.process}</dd>
        <dt className="text-[#737373]">Mã NV</dt>
        <dd className="text-[#171717]">{row.employeeId}</dd>
        <dt className="text-[#737373]">Giây</dt>
        <dd className="text-[#171717]">{row.seconds || "—"}</dd>
        <dt className="text-[#737373]">Thời gian</dt>
        <dd className="text-[#171717]">{formatWhen(row.enteredAt)}</dd>
      </dl>
      <div className="mt-4 h-[min(420px,50vh)] shrink-0">
        <CommentThread
          title="Ghi chú"
          currentUser={currentUser}
          people={people}
          comments={comments}
          onCommentsChange={(next, event) => void onCommentsChange(next, event)}
          placeholder="Viết ghi chú, hoặc @tên"
          nowLabel="Vừa xong"
          labels={COMMENT_LABELS}
        />
      </div>
      {allowed ? (
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="destructive" onClick={onDelete}>
            Xóa
          </Button>
        </div>
      ) : null}
    </BaseDialog>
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
  processes,
  onClose,
  onAddOrders,
  onOrderAdded,
}: {
  processes: OrderProcessOption[];
  onClose: () => void;
  onAddOrders: (codes: string[], processId: number, note: string) => void;
  onOrderAdded: () => void;
}) {
  const [processId, setProcessId] = useState("");
  const [codes, setCodes] = useState("");
  const [note, setNote] = useState("");
  const [seconds, setSeconds] = useState("");
  const [error, setError] = useState("");
  const [addMethod, setAddMethod] = useState<"manual" | "scan">("manual");
  const [preview, setPreview] = useState<ReturnType<typeof previewProcessCodes>>(null);
  const selected = processes.find((item) => item.id === processId) ?? null;
  const selectedProcessId = Number(selected?.id);

  function submitNewOrders(lines: string[]) {
    if (!Number.isInteger(selectedProcessId) || selectedProcessId <= 0) {
      setError("Chọn công đoạn.");
      return;
    }
    onAddOrders(lines, selectedProcessId, note.trim());
    onClose();
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (addMethod === "manual" && processCodeRule(selectedProcessId)) {
      const next = previewProcessCodes(selectedProcessId, codes);
      if (!next) {
        onClose();
        return;
      }
      if (next.after !== "" && next.before === next.after) {
        submitNewOrders(next.after.split("\n"));
        return;
      }
      setPreview(next);
      return;
    }
    onClose();
  }

  return (
    <BaseDialog onClose={onClose} title="Nhập đơn">
      <form className="flex flex-col gap-4" onSubmit={save}>
        <label className="flex flex-col gap-2 text-sm">
          Công đoạn
          <select
            value={processId}
            onChange={(event) => {
              const next = event.target.value;
              setProcessId(next);
              if (next !== processId) {
                setCodes("");
                setAddMethod("manual");
              }
            }}
            className={cn(fieldClass, "bg-background")}
          >
            <option value="">Chọn công đoạn</option>
            {processes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {selected ? (
          <EntryFields
            mode="create"
            code={codes}
            note={note}
            seconds={seconds}
            onCode={setCodes}
            onNote={setNote}
            onSeconds={setSeconds}
            addMethod={addMethod}
            onAddMethodChange={setAddMethod}
            processId={selected.id}
            onOrderAdded={onOrderAdded}
          />
        ) : (
          <p className="text-[13px] text-[#737373]">Chọn công đoạn để nhập số liệu.</p>
        )}
        {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={codes.trim() === ""}>
            Lưu
          </Button>
        </div>
      </form>
      {preview ? (
        <EntryPreviewDialog
          before={preview.before}
          after={preview.after}
          onClose={() => setPreview(null)}
          onConfirm={() => {
            const lines = preview.after.split("\n").filter((line) => line !== "");
            setPreview(null);
            if (lines.length === 0) return;
            submitNewOrders(lines);
          }}
        />
      ) : null}
    </BaseDialog>
  );
}

function SecondsDialog({
  processes,
  onClose,
  onSaved,
}: {
  processes: OrderProcessOption[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(processes.map((item) => [item.id, item.seconds])),
  );

  async function saveSeconds() {
    setPending(true);
    setError("");
    try {
      const message = await saveProcessSeconds(
        processes.map((item) => ({ id: Number(item.id), seconds: values[item.id] ?? "" })),
      );
      sileo.success({ title: message, description: `Cập nhật số giây thành công` });
      await onSaved();
      router.refresh();
      onClose();
    } catch (reason) {
      const message = reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra";
      setError(message);
      sileo.error({ title: "Không lưu được", description: message });
    } finally {
      setPending(false);
    }
  }

  return (
    <BaseDialog onClose={onClose} title="Tùy chỉnh giây">
      <form
        className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto pr-1"
        onSubmit={(event) => {
          event.preventDefault();
          void saveSeconds();
        }}
      >
        {processes.map((item) => (
          <label key={item.id} className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3 text-sm">
            <span className="truncate">{item.name}</span>
            <Input
              value={values[item.id] ?? ""}
              inputMode="numeric"
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [item.id]: event.target.value.replace(/\D/g, ""),
                }))
              }
              className={fieldClass}
            />
          </label>
        ))}
        {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
        <div className="sticky bottom-0 flex justify-end gap-2 bg-popover pt-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Hủy
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang lưu" : "Lưu"}
          </Button>
        </div>
      </form>
    </BaseDialog>
  );
}

function CopyDataDialog({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState<"codes" | "cards">("codes");
  const codes: string[] = [];
  const cards: string[] = [];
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
    <BaseDialog onClose={onClose} title={title}>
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
    </BaseDialog>
  );
}
