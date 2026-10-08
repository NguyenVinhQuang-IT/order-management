"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react";
import { cn } from "@/lib/utils";

export type CoverflowItem = {
  id: string;
  label: string;
  caption?: string;
  name?: string;
};

const DRAG_DIST = 96;
const X_OFFSET = 70;
const Y_OFFSET = 6;
const SCALE_STEP = 0.16;
const OVERLAY_MAX = 0.5;
const BOUNCE = 0.28;
const DURATION = 0.45;
const CARD_W = 156;
const CARD_H = 168;
const FLICK_TO_START = 1100;

function clampIndex(index: number, count: number) {
  return Math.min(count - 1, Math.max(0, index));
}

function indexFromX(x: number, count: number) {
  return clampIndex(Math.round(-x / DRAG_DIST), count);
}

function xForIndex(index: number) {
  return -index * DRAG_DIST;
}

export default function CoverflowDrag({
  items,
  value,
  onChange,
  className,
  ariaLabel = "Coverflow",
}: {
  items: CoverflowItem[];
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const count = items.length;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const selected = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );
  const containerX = useMotionValue(count ? -selected * DRAG_DIST : 0);
  const skipEcho = useRef(value);
  const dragged = useRef(false);

  useEffect(() => {
    if (!count) return;
    if (skipEcho.current === value) return;
    const list = itemsRef.current;
    const index = Math.max(
      0,
      list.findIndex((item) => item.id === value),
    );
    skipEcho.current = value;
    animate(containerX, xForIndex(index), {
      type: "spring",
      bounce: BOUNCE,
      duration: DURATION,
    });
  }, [value, count, containerX]);

  function commit(x: number) {
    const list = itemsRef.current;
    if (!list.length || !onChange) return;
    const id = list[indexFromX(x, list.length)].id;
    skipEcho.current = id;
    onChange(id);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (!count) return;
    dragged.current = Math.abs(info.offset.x) > 4;
    const minX = xForIndex(count - 1);
    const projected =
      info.velocity.x >= FLICK_TO_START
        ? 0
        : containerX.get() + info.velocity.x * 0.22;
    const nearest = Math.round(Math.min(0, Math.max(minX, projected)) / DRAG_DIST) * DRAG_DIST;
    const target = Math.min(0, Math.max(minX, nearest));
    animate(containerX, target, {
      type: "spring",
      bounce: BOUNCE,
      duration: DURATION,
    });
    commit(target);
  }

  function focusIndex(index: number) {
    if (!count) return;
    const target = xForIndex(clampIndex(index, count));
    animate(containerX, target, {
      type: "spring",
      bounce: BOUNCE,
      duration: DURATION,
    });
    commit(target);
  }

  if (!count) return null;

  const activeId = value ?? items[selected]?.id;

  return (
    <div
      role="listbox"
      aria-label={ariaLabel}
      aria-activedescendant={activeId ? `coverflow-${activeId}` : "coverflow-all"}
      tabIndex={0}
      onKeyDown={(event) => {
        const current = indexFromX(containerX.get(), count);
        if (event.key === "ArrowRight") {
          event.preventDefault();
          focusIndex(current + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          focusIndex(current - 1);
        }
      }}
      className={cn(
        "relative isolate h-55 w-full overflow-hidden rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <motion.div
        drag="x"
        style={{ x: containerX }}
        onDragEnd={handleDragEnd}
        dragConstraints={{ left: xForIndex(Math.max(count - 1, 0)), right: 0 }}
        dragElastic={0.12}
        className="absolute inset-0 flex cursor-grab items-center justify-center active:cursor-grabbing"
      >
        {items.map((item, index) => (
          <Card
            key={item.id || "all"}
            index={index}
            item={item}
            containerX={containerX}
            selected={item.id === activeId}
            onSelect={() => {
              if (dragged.current) {
                dragged.current = false;
                return;
              }
              focusIndex(index);
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}

function Card({
  index,
  item,
  containerX,
  selected,
  onSelect,
}: {
  index: number;
  item: CoverflowItem;
  containerX: MotionValue<number>;
  selected: boolean;
  onSelect: () => void;
}) {
  function distance(x: number) {
    return index + x / DRAG_DIST;
  }

  const x = useTransform(containerX, (value) => distance(value) * X_OFFSET - value);
  const y = useTransform(containerX, (value) => Math.abs(distance(value)) * Y_OFFSET);
  const scale = useTransform(containerX, (value) =>
    Math.max(0, 1 - Math.abs(distance(value)) * SCALE_STEP),
  );
  const zIndex = useTransform(containerX, (value) => 100 - Math.round(Math.abs(distance(value)) * 10));
  const opacity = useTransform(containerX, (value) =>
    Math.max(0, Math.min(1, 2.2 - Math.abs(distance(value)))),
  );
  const overlayOpacity = useTransform(containerX, (value) =>
    Math.min(OVERLAY_MAX, Math.abs(distance(value)) * 0.28),
  );
  const borderOpacity = useTransform(containerX, (value) =>
    Math.max(0, 1 - Math.abs(distance(value)) * 2),
  );
  const contentOpacity = useTransform(containerX, (value) => {
    const depth = Math.abs(distance(value));
    return depth < 0.35 ? 1 - depth / 0.35 : 0;
  });

  return (
    <motion.button
      type="button"
      id={item.id ? `coverflow-${item.id}` : "coverflow-all"}
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      style={{
        x,
        y,
        scale,
        zIndex,
        opacity,
        width: CARD_W,
        height: CARD_H,
        marginTop: -CARD_H / 2,
        marginLeft: -CARD_W / 2,
      }}
      className="absolute top-1/2 left-1/2 origin-center overflow-hidden rounded-xl border border-[#e6e6e6] bg-white text-left shadow-md"
    >
      <motion.span
        style={{ opacity: contentOpacity }}
        className="flex h-full flex-col px-3 py-3"
      >
        <span className="text-[10px] font-medium tracking-[0.12em] text-[#8a8a8a] uppercase">
          {item.caption ?? "Số thẻ"}
        </span>
        <span className="mt-1 text-[22px] font-semibold tracking-tight text-[#171717] tabular-nums">
          {item.label}
        </span>
        {item.name ? (
          <span className="mt-auto line-clamp-3 text-[12px] font-medium leading-snug text-[#3d3d3d]">
            {item.name}
          </span>
        ) : null}
      </motion.span>
      <motion.span
        style={{ opacity: overlayOpacity }}
        className="pointer-events-none absolute inset-0 bg-black/50"
      />
      <motion.span
        style={{ opacity: borderOpacity }}
        className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#171717]"
      />
    </motion.button>
  );
}
