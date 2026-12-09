"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const CELL = { type: "spring", stiffness: 520, damping: 34, mass: 0.45 } as const;

const EASE = [0.23, 1, 0.32, 1] as const;
const ROLL = { duration: 0.18, ease: EASE } as const;
const STILL = { duration: 0 } as const;

const slotFor = (digits: number) => Math.max(32, 18 + digits * 8);
const GAP = 15;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const arrow = (can: boolean) =>
  `flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#e6e6e6] bg-white outline-none transition-colors duration-150 focus-visible:bg-[#4568FF]/[0.06] focus-visible:shadow-[inset_0_0_0_1px_#4568FF] dark:focus-visible:bg-[#93B0FF]/[0.1] dark:focus-visible:shadow-[inset_0_0_0_1px_#93B0FF] ${can
    ? "text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-white/[0.06] dark:hover:text-stone-200"
    : "text-stone-300 dark:text-white/20"
  }`;

export type PaginationItem = number | "gap-l" | "gap-r";

export function paginate(
  page: number,
  count: number,
  siblings: number,
  boundaries: number,
): PaginationItem[] {
  const total = 2 * boundaries + 2 * siblings + 3;
  if (count <= total) return range(1, count);

  const nearStart = page < boundaries + siblings + 2;
  const nearEnd = page > count - boundaries - siblings - 1;

  if (nearStart) {
    return [
      ...range(1, 2 * siblings + boundaries + 2),
      "gap-r",
      ...range(count - boundaries + 1, count),
    ];
  }
  if (nearEnd) {
    return [
      ...range(1, boundaries),
      "gap-l",
      ...range(count - 2 * siblings - boundaries - 1, count),
    ];
  }
  return [
    ...range(1, boundaries),
    "gap-l",
    ...range(page - siblings, page + siblings),
    "gap-r",
    ...range(count - boundaries + 1, count),
  ];
}

export type UsePaginationOptions = {
  count: number;
  page?: number;
  defaultPage?: number;
  siblings?: number;
  boundaries?: number;
  onPageChange?: (page: number) => void;
};

export function usePagination({
  count,
  page,
  defaultPage = 1,
  siblings = 1,
  boundaries = 1,
  onPageChange,
}: UsePaginationOptions) {
  const clampTo = useCallback(
    (value: number) => Math.min(Math.max(1, value), Math.max(1, count)),
    [count],
  );

  const [internal, setInternal] = useState(() => clampTo(defaultPage));
  const controlled = page !== undefined;
  const current = clampTo(controlled ? page : internal);

  const emit = useRef(onPageChange);
  emit.current = onPageChange;

  const previous = useRef(current);
  const direction = current >= previous.current ? 1 : -1;
  useEffect(() => {
    previous.current = current;
  }, [current]);

  const goTo = useCallback(
    (value: number) => {
      const next = clampTo(value);
      if (next === previous.current) return;
      if (!controlled) setInternal(next);
      emit.current?.(next);
    },
    [clampTo, controlled],
  );

  const items = paginate(current, count, siblings, boundaries);

  return {
    page: current,
    count,
    items,
    direction,
    thumbIndex: items.indexOf(current),
    canPrev: current > 1,
    canNext: current < count,
    goTo,
    prev: () => goTo(current - 1),
    next: () => goTo(current + 1),
  };
}

export type PaginationProps = {
  count: number;
  page?: number;
  defaultPage?: number;
  siblings?: number;
  boundaries?: number;
  onPageChange?: (page: number) => void;
  label?: string;
  className?: string;
  orientation?: "horizontal" | "vertical";
};

function Chevron({ direction }: { direction: "left" | "right" | "up" | "down" }) {
  const turn =
    direction === "left"
      ? "-scale-x-100"
      : direction === "up"
        ? "-rotate-90"
        : direction === "down"
          ? "rotate-90"
          : undefined;
  return (
    <svg
      viewBox="0 0 12 12"
      width="12"
      height="12"
      aria-hidden="true"
      focusable="false"
      className={turn}
    >
      <path
        d="M4.75 2.75 8 6l-3.25 3.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Pagination({
  count,
  page,
  defaultPage,
  siblings,
  boundaries,
  onPageChange,
  label = "Pagination",
  className = "",
  orientation = "horizontal",
}: PaginationProps) {
  const pagination = usePagination({
    count,
    page,
    defaultPage,
    siblings,
    boundaries,
    onPageChange,
  });
  const { items, direction, thumbIndex, canPrev, canNext } = pagination;
  const current = pagination.page;

  const reduced = useReducedMotion();
  const vertical = orientation === "vertical";
  const digits = String(Math.max(1, count)).length;
  const slot = slotFor(digits);

  const [spoken, setSpoken] = useState("");
  useEffect(() => {
    const t = setTimeout(
      () => setSpoken(`Trang ${current} / ${Math.max(1, count)}`),
      500,
    );
    return () => clearTimeout(t);
  }, [current, count]);

  return (
    <nav
      aria-label={label}
      className={`${vertical ? "flex h-full min-h-0 shrink-0" : "inline-block"} ${className}`}
    >
      <div
        className={`flex ${vertical ? "h-full min-h-0 flex-col items-center" : "items-center"}`}
        style={{ gap: GAP }}
      >
        <button
          type="button"
          aria-label="Trang trước"
          aria-disabled={!canPrev}
          onClick={() => canPrev && pagination.prev()}
          className={arrow(canPrev)}
        >
          <Chevron direction={vertical ? "up" : "left"} />
        </button>
        <div
          className={
            vertical
              ? "min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : undefined
          }
        >
          <div className="relative">
            <motion.span
              aria-hidden
              initial={false}
              animate={
                vertical
                  ? {
                    y: Math.max(0, thumbIndex) * (slot + GAP),
                    opacity: thumbIndex < 0 ? 0 : 1,
                  }
                  : {
                    x: Math.max(0, thumbIndex) * (slot + GAP),
                    opacity: thumbIndex < 0 ? 0 : 1,
                  }
              }
              transition={reduced ? STILL : CELL}
              style={vertical ? { width: slot, height: slot } : { width: slot }}
              className={
                vertical
                  ? "absolute inset-x-0 top-0 rounded-[9px] bg-stone-800 dark:bg-stone-100"
                  : "absolute inset-y-0 left-0 rounded-[9px] bg-stone-800 dark:bg-stone-100"
              }
            />
            <ol className={`relative flex ${vertical ? "flex-col items-center" : ""}`} style={{ gap: GAP }}>
              {items.map((item) => {
                if (typeof item !== "number") {
                  return (
                    <li
                      key={item}
                      aria-hidden
                      style={vertical ? { width: slot, height: slot } : { width: slot }}
                      className="box-border flex h-8 items-center justify-center rounded-[9px] border border-[#e6e6e6] bg-white text-[12.5px] text-stone-400 dark:text-stone-500"
                    >
                      &hellip;
                    </li>
                  );
                }

                const selected = item === current;
                return (
                  <li key={`slot-${item}`} style={vertical ? { width: slot, height: slot } : { width: slot }}>
                    <button
                      type="button"
                      aria-label={`Trang ${item}`}
                      aria-current={selected ? "page" : undefined}
                      onClick={() => pagination.goTo(item)}
                      className={`box-border flex w-full items-center justify-center rounded-[9px] border text-[12.5px] tabular-nums outline-none transition-colors duration-150 focus-visible:bg-[#4568FF]/6 focus-visible:shadow-[inset_0_0_0_1px_#4568FF] dark:focus-visible:bg-[#93B0FF]/10 dark:focus-visible:shadow-[inset_0_0_0_1px_#93B0FF] ${vertical ? "h-full" : "h-8"
                        } ${selected
                          ? "border-[#171717] bg-transparent font-medium text-white dark:text-stone-900"
                          : "border-[#e6e6e6] bg-white text-stone-500 hover:bg-[#f3f3f3] hover:text-stone-800 dark:text-stone-400 dark:hover:bg-white/6 dark:hover:text-stone-200"
                        }`}
                    >
                      <motion.span
                        key={item}
                        initial={
                          reduced
                            ? false
                            : vertical
                              ? { opacity: 0, y: 8 * direction }
                              : { opacity: 0, x: 8 * direction }
                        }
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={reduced ? STILL : ROLL}
                      >
                        {item}
                      </motion.span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <button
          type="button"
          aria-label="Trang sau"
          aria-disabled={!canNext}
          onClick={() => canNext && pagination.next()}
          className={arrow(canNext)}
        >
          <Chevron direction={vertical ? "down" : "right"} />
        </button>
      </div>
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </nav>
  );
}
