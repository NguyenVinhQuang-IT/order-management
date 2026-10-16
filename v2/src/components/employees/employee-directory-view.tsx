"use client";

import { createEmployee, removeEmployees, updateEmployee } from "@/lib/employee-api";
import type { EmployeeRecord } from "@/types/employee";
import type {
  ConfirmDialogProps,
  EmployeeDialogProps,
  EmployeeDirectoryViewProps,
  EmployeeFormValues,
  OverlayProps,
} from "@/types/employee-directory-view";
import { MoreHorizontalIcon, PlusIcon, UserRoundIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { DataTable, type DataColumn, type DataTableHandle, type DataTableSelection } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleLabel } from "@/lib/utils";

function staffCode(employee: EmployeeRecord) {
  return employee.scanCodes.join(", ");
}

function scanCodesFromInput(value: string) {
  const codes: string[] = [];
  for (const part of value.split(/[,;\n]/)) {
    const code = part.trim();
    if (code && !codes.includes(code)) codes.push(code);
  }
  return codes;
}

export function EmployeeDirectoryView({ employees }: EmployeeDirectoryViewProps) {
  const router = useRouter();
  const tableRef = useRef<DataTableHandle<EmployeeRecord>>(null);
  const [selectionSummary, setSelectionSummary] = useState<DataTableSelection | null>(null);
  const [query, setQuery] = useState("");
  const [menuId, setMenuId] = useState<number | null>(null);
  const [editing, setEditing] = useState<EmployeeRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<EmployeeRecord[] | null>(null);

  const term = query.trim().toLowerCase();
  const rows = term
    ? employees.filter((employee) =>
      `${employee.id} ${employee.name} ${staffCode(employee)} ${roleLabel(employee.role)}`
        .toLowerCase()
        .includes(term),
    )
    : employees;

  async function saveEmployee(values: EmployeeFormValues) {
    const scanCodes = scanCodesFromInput(values.scanCodes);
    const name = values.name.trim();
    if (editing) {
      await updateEmployee(editing.id, {
        name,
        role: values.role,
        scanCodes,
        password: values.password.trim() || undefined,
      });
    } else {
      await createEmployee({
        id: Number(values.id),
        name,
        role: values.role,
        scanCodes,
        password: values.password,
      });
    }
    router.refresh();
  }

  async function deleteEmployees(ids: number[]) {
    await removeEmployees(ids);
    tableRef.current?.clear();
    router.refresh();
  }

  const columns: DataColumn<EmployeeRecord>[] = [
    {
      id: "id",
      header: "Số thẻ",
      copyValue: (row) => String(row.id),
      cell: (row) => (
        <span className="text-[15px] font-semibold tracking-tight text-[#171717] tabular-nums">{row.id}</span>
      ),
    },
    {
      id: "name",
      header: "Tên",
      copyValue: (row) => row.name,
      cell: (row) => <span className="text-[14px] text-[#171717]">{row.name}</span>,
    },
    {
      id: "code",
      header: "Mã số",
      copyValue: (row) => staffCode(row),
      cell: (row) => (
        <span className="text-[14px] font-medium tabular-nums text-[#171717]">{staffCode(row) || "—"}</span>
      ),
    },
    {
      id: "role",
      header: "Vai trò",
      copyValue: (row) => roleLabel(row.role),
      cell: (row) => (
        <span className="inline-flex rounded-md bg-[#f3f3f3] px-1.5 py-0.5 text-[11px] font-medium text-[#171717]">
          {roleLabel(row.role)}
        </span>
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
            aria-label={`Thao tác ${row.name}`}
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
                onClick={() => {
                  setMenuId(null);
                  setCreating(false);
                  setEditing(row);
                }}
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
  ];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="mx-auto flex mb-4 h-full min-h-0 w-full max-w-[1760px] flex-1 flex-col px-4 pt-4 pb-7 md:px-5">
        <header className="flex shrink-0 flex-col gap-4 border-b border-[#ececec] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full border border-[#e6e6e6] bg-white text-[#171717]">
              <UserRoundIcon className="size-4" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight">Số thẻ</h1>
              <p className="text-[13px] leading-5 text-[#737373]">Danh sách nhân viên và mã thẻ</p>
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
                  onClick={() => {
                    const picked = tableRef.current?.selectedRows() ?? [];
                    if (picked.length) setPendingDelete(picked);
                  }}
                >
                  Xóa đã chọn
                </button>
              </div>
            ) : null}
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm số thẻ, tên, mã số"
              className="h-9 w-56 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] shadow-none"
            />
            <Button
              type="button"
              className="h-9 rounded-lg bg-[#171717] px-3 text-[13px] font-medium text-white shadow-none hover:bg-black"
              onClick={() => {
                setEditing(null);
                setCreating(true);
              }}
            >
              <PlusIcon />
              Thêm nhân viên
            </Button>
          </div>
        </header>

        <div className="mt-4 min-h-0 flex-1">
          <DataTable
            ref={tableRef}
            data={rows}
            columns={columns}
            getRowId={(row) => String(row.id)}
            empty={"Không có nhân viên khớp tìm kiếm."}
            onSelectionChange={setSelectionSummary}
          />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-7 items-center justify-end gap-4 border-t border-[#e2e2e2] bg-white px-4 text-[12px] text-[#3d3d3d]">
        {selectionSummary ? <span>{selectionSummary.rowCount} hàng</span> : null}
        <span>{rows.length} thẻ</span>
      </div>

      {creating || editing ? (
        <EmployeeDialog
          employee={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSave={saveEmployee}
        />
      ) : null}
      {pendingDelete ? (
        <ConfirmDialog
          rows={pendingDelete}
          onClose={() => setPendingDelete(null)}
          onConfirm={async () => {
            await deleteEmployees(pendingDelete.map((row) => row.id));
            setPendingDelete(null);
          }}
        />
      ) : null}
    </div>
  );
}

function EmployeeDialog({ employee, onClose, onSave }: EmployeeDialogProps) {
  const [id, setId] = useState(employee ? String(employee.id) : "");
  const [name, setName] = useState(employee?.name ?? "");
  const [scanCodes, setScanCodes] = useState(employee ? staffCode(employee) : "");
  const [role, setRole] = useState<EmployeeRecord["role"]>(employee?.role ?? "employee");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <Overlay onClose={onClose} title={employee ? "Sửa nhân viên" : "Thêm nhân viên"}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          void onSave({ id, name, scanCodes, role, password })
            .then(onClose)
            .catch((reason: unknown) => {
              setError(reason instanceof Error ? reason.message : "Có lỗi xảy ra");
            })
            .finally(() => setPending(false));
        }}
      >
        <label className="flex flex-col gap-2 text-sm">
          Số thẻ
          <Input
            value={id}
            disabled={employee !== null}
            onChange={(event) => setId(event.target.value.replace(/\D/g, ""))}
            className="h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Tên
          <Input value={name} onChange={(event) => setName(event.target.value)} className="h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]" />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Mã quét
          <Input
            value={scanCodes}
            onChange={(event) => setScanCodes(event.target.value.toUpperCase())}
            placeholder="PBB0018, PBA0001"
            className="h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Vai trò
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as EmployeeRecord["role"])}
            className="h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]"
          >
            <option value="employee">Nhân viên</option>
            <option value="manager">Quản lý</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Mật khẩu
          <Input
            type="password"
            value={password}
            autoComplete="new-password"
            placeholder={employee ? "Để trống nếu không đổi" : ""}
            onChange={(event) => setPassword(event.target.value)}
            className="h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]"
          />
        </label>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Hủy
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang lưu" : "Lưu"}
          </Button>
        </div>
      </form>
    </Overlay>
  );
}

function ConfirmDialog({ rows, onClose, onConfirm }: ConfirmDialogProps) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const label =
    rows.length === 1
      ? `Xóa ${rows[0]?.name}? Thao tác này không hoàn tác được.`
      : `Xóa ${rows.length} nhân viên đã chọn? Thao tác này không hoàn tác được.`;

  return (
    <Overlay onClose={onClose} title="Xóa nhân viên">
      <p className="text-sm text-muted-foreground">{label}</p>
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Hủy
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setPending(true);
            setError("");
            void onConfirm()
              .catch((reason: unknown) => {
                setError(reason instanceof Error ? reason.message : "Có lỗi xảy ra");
                setPending(false);
              });
          }}
        >
          {pending ? "Đang xóa" : "Xóa"}
        </Button>
      </div>
    </Overlay>
  );
}

function Overlay({ title, onClose, children }: OverlayProps) {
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
