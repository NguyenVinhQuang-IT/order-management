"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

export type StackSeries = {
  key: string;
  label: string;
  color: string;
};

export type StackRow = {
  id: string;
  label: string;
  parts: { key: string; value: number }[];
};

type Tip = {
  x: number;
  y: number;
  row: string;
  label: string;
  value: number;
  color: string;
};

const PAD = { top: 8, right: 8, bottom: 28, left: 40 };

export function StackedBarChart({
  rows,
  series,
  label,
  formatValue,
}: {
  rows: StackRow[];
  series: StackSeries[];
  label: string;
  formatValue: (value: number) => string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      setSize({ width: box.width, height: box.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const byKey = new Map(series.map((item) => [item.key, item]));
  const totals = rows.map((row) => row.parts.reduce((sum, part) => sum + part.value, 0));
  const max = niceMax(Math.max(0, ...totals));
  const slot = 36;
  const width = Math.max(size.width, PAD.left + PAD.right + rows.length * slot);
  const height = Math.max(size.height, 120);
  const plotW = width - PAD.left - PAD.right;
  const plotH = height - PAD.top - PAD.bottom;
  const ticks = [0, 0.5, 1];

  function showTip(event: MouseEvent<HTMLButtonElement>, next: Omit<Tip, "x" | "y">) {
    const host = hostRef.current;
    if (!host) return;
    const bounds = host.getBoundingClientRect();
    setTip({
      ...next,
      x: event.clientX - bounds.left + host.scrollLeft,
      y: event.clientY - bounds.top,
    });
  }

  return (
    <div
      ref={hostRef}
      className="relative h-full min-h-0 overflow-x-auto overflow-y-hidden"
      onMouseLeave={() => setTip(null)}
    >
      {size.width > 0 && (
        <div className="relative" style={{ width, height }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="block font-sans"
          role="img"
          aria-label={label}
        >
          {ticks.map((tick) => {
            const y = PAD.top + plotH * (1 - tick);
            return (
              <g key={tick}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y} y2={y} stroke="#e6e6e6" />
                <text x={PAD.left - 8} y={y + 4} textAnchor="end" fill="#737373" fontSize="11">
                  {formatValue(Math.round(max * tick))}
                </text>
              </g>
            );
          })}
          {rows.map((row, index) => {
            const slotW = plotW / rows.length;
            const barW = Math.min(22, Math.max(10, slotW * 0.55));
            const barX = PAD.left + index * slotW + (slotW - barW) / 2;
            return (
              <text
                key={row.id}
                x={barX + barW / 2}
                y={height - 8}
                textAnchor="middle"
                fill="#737373"
                fontSize="11"
              >
                {row.label}
              </text>
            );
          })}
        </svg>
        {rows.map((row, index) => {
          const slotW = plotW / rows.length;
          const barW = Math.min(22, Math.max(10, slotW * 0.55));
          const barX = PAD.left + index * slotW + (slotW - barW) / 2;
          const total = totals[index];
          const barH = max > 0 && total > 0 ? (total / max) * plotH : 0;
          const barY = PAD.top + plotH - barH;
          if (barH <= 0) return null;
          return (
            <div
              key={row.id}
              className="absolute flex flex-col-reverse overflow-hidden rounded-[5px]"
              style={{ left: barX, top: barY, width: barW, height: barH }}
            >
              {row.parts.filter((part) => part.value > 0).map((part) => {
                const meta = byKey.get(part.key);
                const color = meta?.color ?? "#a3a3a3";
                return (
                  <button
                    key={part.key}
                    type="button"
                    className="block w-full shrink-0 cursor-pointer border-0 p-0"
                    style={{ height: (part.value / total) * barH, backgroundColor: color }}
                    aria-label={`${row.label}, ${meta?.label ?? part.key}, ${formatValue(part.value)}`}
                    onMouseEnter={(event) =>
                      showTip(event, {
                        row: row.label,
                        label: meta?.label ?? part.key,
                        value: part.value,
                        color,
                      })
                    }
                    onMouseMove={(event) =>
                      showTip(event, {
                        row: row.label,
                        label: meta?.label ?? part.key,
                        value: part.value,
                        color,
                      })
                    }
                  />
                );
              })}
            </div>
          );
        })}
        </div>
      )}
      {tip && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg border border-[#e6e6e6] bg-white px-2.5 py-1.5 text-[12px] shadow-sm"
          style={{
            left: Math.min(tip.x + 12, Math.max(0, size.width - 180)),
            top: Math.max(8, tip.y - 48),
          }}
        >
          <p className="text-[#737373]">{tip.row}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[#171717]">
            <span className="size-2 rounded-full" style={{ background: tip.color }} />
            <span>{tip.label}</span>
            <span className="tabular-nums font-medium">{formatValue(tip.value)}</span>
          </p>
        </div>
      )}
    </div>
  );
}

function niceMax(value: number) {
  if (value <= 0) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const nice = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}
