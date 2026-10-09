"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { MoreHorizontalIcon, PlusIcon, UserRoundIcon } from "lucide-react";
import NavBar from "../../../components/animated-navbar-menu-with-morphing-hover-state/nav-menu";
import { DataTable, type DataColumn, type DataTableHandle, type DataTableSelection } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EMPLOYEES, roleLabel, type Employee } from "@/data/employees";

const fieldClass =
  "h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]";

function staffCode(employee: Employee) {
  return [employee.pbb, employee.pba].filter(Boolean).join(", ");
}

export function EmployeeDirectoryView() {
  const tableRef = useRef<DataTableHandle<Employee>>(null);
  const [selectionSummary, setSelectionSummary] = useState<DataTableSelection | null>(null);
  const [query, setQuery] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Employee[] | null>(null);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return EMPLOYEES;
    return EMPLOYEES.filter((employee) =>
      `${employee.id} ${employee.name} ${employee.pbb} ${employee.pba} ${roleLabel(employee.role)}`
        .toLowerCase()
        .includes(term),
    );
  }, [query]);

  const columns = useMemo<DataColumn<Employee>[]>(
    () => [
      {
        id: "id",
        header: "Số thẻ",
        copyValue: (row) => row.id,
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
    ],
    [menuId],
  );

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white text-[#171717]">
      <div className="shrink-0">
        <NavBar />
      </div>
      <div className="mx-auto flex mb-4 min-h-0 w-full max-w-[1760px] flex-1 flex-col px-4 pt-4 pb-7 md:px-5">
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
            getRowId={(row) => row.id}
            empty="Không có nhân viên khớp tìm kiếm."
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
        />
      ) : null}
      {pendingDelete ? (
        <ConfirmDialog
          rows={pendingDelete}
          onClose={() => setPendingDelete(null)}
        />
      ) : null}
    </div>
  );
}

function EmployeeDialog({
  employee,
  onClose,
}: {
  employee: Employee | null;
  onClose: () => void;
}) {
  const [id, setId] = useState(employee?.id ?? "");
  const [name, setName] = useState(employee?.name ?? "");
  const [pbb, setPbb] = useState(employee?.pbb ?? "");
  const [pba, setPba] = useState(employee?.pba ?? "");
  const [role, setRole] = useState<Employee["role"]>(employee?.role ?? "employee");

  return (
    <Overlay onClose={onClose} title={employee ? "Sửa nhân viên" : "Thêm nhân viên"}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onClose();
        }}
      >
        <label className="flex flex-col gap-2 text-sm">
          Số thẻ
          <Input value={id} onChange={(event) => setId(event.target.value.replace(/\D/g, ""))} className={fieldClass} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Tên
          <Input value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Mã PBB
          <Input value={pbb} onChange={(event) => setPbb(event.target.value.toUpperCase())} className={fieldClass} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Mã PBA
          <Input value={pba} onChange={(event) => setPba(event.target.value.toUpperCase())} className={fieldClass} />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Vai trò
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as Employee["role"])}
            className={fieldClass}
          >
            <option value="employee">Nhân viên</option>
            <option value="manager">Quản lý</option>
          </select>
        </label>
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

function ConfirmDialog({
  rows,
  onClose,
}: {
  rows: Employee[];
  onClose: () => void;
}) {
  const label =
    rows.length === 1
      ? `Xóa ${rows[0]?.name}? Thao tác này không hoàn tác được.`
      : `Xóa ${rows.length} nhân viên đã chọn? Thao tác này không hoàn tác được.`;

  return (
    <Overlay onClose={onClose} title="Xóa nhân viên">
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
  children: ReactNode;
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
