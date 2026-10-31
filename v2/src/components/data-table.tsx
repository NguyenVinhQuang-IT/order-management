"use client";

import { useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

export type DataColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  copyValue?: (row: T) => string;
};

export type DataTableSelection = {
  rowCount: number;
  columnCount: number;
};

export type DataTableHandle<T> = {
  copy: () => Promise<void>;
  clear: () => void;
  selectedRows: () => T[];
};

type Selection = {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
};

type GridAnchor = { row: number; col: number };

const tableFeatureSet = tableFeatures({});

function rangeBounds(selection: Selection) {
  return {
    rowMin: Math.min(selection.startRow, selection.endRow),
    rowMax: Math.max(selection.startRow, selection.endRow),
    colMin: Math.min(selection.startCol, selection.endCol),
    colMax: Math.max(selection.startCol, selection.endCol),
  };
}

export function DataTable<T extends Record<string, any>>({
  ref,
  data,
  columns: columnDefs,
  getRowId,
  empty = "Không có dữ liệu.",
  loading = false,
  onSelectionChange,
  onRowDoubleClick,
  className,
  tableClassName,
}: {
  ref?: Ref<DataTableHandle<T>>;
  data: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  empty?: string;
  loading?: boolean;
  onSelectionChange?: (selection: DataTableSelection | null) => void;
  onRowDoubleClick?: (row: T) => void;
  className?: string;
  tableClassName?: string;
}) {
  const tableId = useId();
  const [selection, setSelection] = useState<Selection | null>(null);
  const anchorRef = useRef<GridAnchor | null>(null);
  const dragRef = useRef<GridAnchor | null>(null);
  const selectionRef = useRef<Selection | null>(null);
  const toggleRef = useRef(false);
  const rowClickRef = useRef<{ row: number; at: number } | null>(null);
  const dataRef = useRef(data);
  const selectedRowsRef = useRef<T[]>([]);
  const onSelectionChangeRef = useRef(onSelectionChange);
  selectionRef.current = selection;
  dataRef.current = data;
  onSelectionChangeRef.current = onSelectionChange;

  const copyable = useMemo(
    () => columnDefs.filter((column) => column.copyValue),
    [columnDefs],
  );

  const bounds = selection ? rangeBounds(selection) : null;
  const selectedRows = bounds
    ? data.slice(bounds.rowMin, bounds.rowMax + 1)
    : [];
  selectedRowsRef.current = selectedRows;
  const rowCount = bounds ? bounds.rowMax - bounds.rowMin + 1 : 0;
  const columnCount = bounds ? bounds.colMax - bounds.colMin + 1 : 0;

  function clearSelection() {
    setSelection(null);
    anchorRef.current = null;
  }

  function copyIndex(columnId: string) {
    return copyable.findIndex((column) => column.id === columnId);
  }

  function cellIsSelected(rowIndex: number, columnIndex: number) {
    const current = selectionRef.current;
    if (!current) return false;
    const currentBounds = rangeBounds(current);
    return (
      rowIndex >= currentBounds.rowMin &&
      rowIndex <= currentBounds.rowMax &&
      columnIndex >= currentBounds.colMin &&
      columnIndex <= currentBounds.colMax
    );
  }

  function selectWholeColumn(columnIndex: number) {
    const rows = dataRef.current;
    if (!rows.length) return;
    const current = selectionRef.current;
    if (current) {
      const currentBounds = rangeBounds(current);
      const wholeColumn =
        currentBounds.colMin === columnIndex &&
        currentBounds.colMax === columnIndex &&
        currentBounds.rowMin === 0 &&
        currentBounds.rowMax === rows.length - 1;
      if (wholeColumn) {
        clearSelection();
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

  async function copySelection() {
    const current = selectionRef.current;
    const rows = dataRef.current;
    if (!current) return;
    const { rowMin, rowMax, colMin, colMax } = rangeBounds(current);
    const lines: string[] = [];
    for (let rowIndex = rowMin; rowIndex <= rowMax; rowIndex += 1) {
      const row = rows[rowIndex];
      if (!row) continue;
      const values: string[] = [];
      for (let columnIndex = colMin; columnIndex <= colMax; columnIndex += 1) {
        const column = copyable[columnIndex];
        if (column?.copyValue) values.push(column.copyValue(row));
      }
      lines.push(values.join("\t"));
    }
    const text = lines.join("\n");
    if (!text) return;
    await navigator.clipboard?.writeText(text);
  }

  useImperativeHandle(ref, () => ({
    copy: copySelection,
    clear: clearSelection,
    selectedRows: () => selectedRowsRef.current,
  }));

  useEffect(() => {
    onSelectionChangeRef.current?.(
      selection ? { rowCount, columnCount } : null,
    );
  }, [selection, rowCount, columnCount]);

  useEffect(() => {
    function onPointerMove(event: PointerEvent) {
      const origin = dragRef.current;
      if (!origin) return;
      const node = document.elementFromPoint(event.clientX, event.clientY);
      const cell = node?.closest("[data-grid-cell]");
      if (!(cell instanceof HTMLElement) || cell.dataset.gridOwner !== tableId) return;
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
  }, [tableId]);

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
      if (!selectionRef.current) return;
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
      const grid = target.closest("[data-grid-cell], [data-grid-header]");
      if (grid instanceof HTMLElement && grid.dataset.gridOwner === tableId) return;
      if (target.closest("[data-selection-toolbar]")) return;
      anchorRef.current = null;
      setSelection(null);
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [selection, tableId]);

  const columnHelper = useMemo(
    () => createColumnHelper<typeof tableFeatureSet, T>(),
    [],
  );

  const columns = useMemo(
    () =>
      columnHelper.columns(
        columnDefs.map((column) =>
          columnHelper.display({
            id: column.id,
            header: column.header,
            cell: (info) => column.cell(info.row.original),
          }),
        ),
      ),
    [columnDefs, columnHelper],
  );

  const table = useTable({
    features: tableFeatureSet,
    columns,
    data,
    getRowId,
  });

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className={cn("w-full border-collapse text-sm select-none", tableClassName ?? "min-w-220")}>
          <thead className="sticky top-0 z-10 bg-white">
            {table.getHeaderGroups().map((group) => (
              <tr
                key={group.id}
                className="border-b border-[#ececec] text-left text-[10px] font-medium tracking-[0.14em] text-[#8a8a8a] uppercase"
              >
                {group.headers.map((header) => {
                  const columnIndex = copyIndex(header.column.id);
                  const active =
                    bounds != null &&
                    columnIndex >= 0 &&
                    bounds.colMin === columnIndex &&
                    bounds.colMax === columnIndex &&
                    bounds.rowMin === 0 &&
                    bounds.rowMax === data.length - 1;
                  return (
                    <th key={header.id} className="px-3 py-2.5 font-medium">
                      {columnIndex >= 0 ? (
                        <button
                          type="button"
                          data-grid-header=""
                          data-grid-owner={tableId}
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
            {loading ? (
              Array.from({ length: Math.max(data.length, 8) }, (_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} className="border-b border-divider-soft last:border-0">
                  {columnDefs.map((column) => (
                    <td key={column.id} className="px-3 py-4">
                      <div
                        className={cn(
                          "h-4 animate-pulse rounded bg-[#ececec]",
                          "w-3/5",
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columnDefs.length} className="px-3 py-10 text-muted-foreground">
                  {empty}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row, rowIndex) => (
                <tr
                  key={row.id}
                  className="border-b border-divider-soft last:border-0"
                  onPointerUp={(event) => {
                    if (!onRowDoubleClick || event.button !== 0) return;
                    const now = Date.now();
                    const last = rowClickRef.current;
                    if (last && last.row === rowIndex && now - last.at < 400) {
                      rowClickRef.current = null;
                      onRowDoubleClick(row.original);
                      return;
                    }
                    rowClickRef.current = { row: rowIndex, at: now };
                  }}
                >
                  {row.getAllCells().map((cell) => {
                    const columnIndex = copyIndex(cell.column.id);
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
                        data-grid-owner={columnIndex >= 0 ? tableId : undefined}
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
    </div>
  );
}
