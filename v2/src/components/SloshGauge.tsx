"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const STEP_SECONDS = 1 / 120;
const DT_MAX = 0.05;
const TILT_GAIN = 0.07;
const TILT_MAX = 30;
const REST_POS = 0.05;
const REST_VEL = 2;
const STEP = 2;
const BIG = 10;
const BAND = 10;

type Sim = {
  x: number;
  v: number;
  L: number;
  raf: number;
  last: number;
};

type Grip = {
  id: number;
  rect: DOMRect;
  scale: number;
  band: boolean;
  grab: number | null;
  at: number;
  sent: number;
};

type Live = {
  viscosity: number;
  tilt: number;
  splash: number;
  width: number;
  height: number;
  value?: number;
  onChange?: (value: number) => void;
  unit: string;
};

export type SloshGaugeProps = {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  interactive?: boolean;
  showValue?: boolean;
  disabled?: boolean;
  liquidColor?: string;
  glassColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  ticks?: number;
  viscosity?: number;
  tilt?: number;
  splash?: number;
  unit?: string;
  ariaLabel?: string;
  className?: string;
};

function onColor(hex: string) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? [...raw].map((char) => char + char).join("") : raw;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return "#ffffff";
  const luminance =
    (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return luminance >= 150 ? "#111111" : "#ffffff";
}

export default function SloshGauge({
  value,
  defaultValue = 60,
  onChange,
  interactive = false,
  showValue = true,
  disabled = false,
  liquidColor = "#f5f5f5",
  glassColor = "#27272a",
  width = 88,
  height = 180,
  radius = 20,
  ticks = 4,
  viscosity = 0.15,
  tilt = 0.45,
  splash = 0.42,
  unit = "%",
  ariaLabel = "Level",
  className = "",
}: SloshGaugeProps) {
  const root = useRef<HTMLDivElement>(null);
  const liquid = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const textA = useRef<HTMLSpanElement>(null);
  const textB = useRef<HTMLSpanElement>(null);
  const start = clamp(value ?? defaultValue, 0, 100);
  const sim = useRef<Sim>({ x: start, v: 0, L: start, raf: 0, last: 0 });
  const grip = useRef<Grip | null>(null);
  const reduce = useRef(false);
  const [held, setHeld] = useState(false);
  const live = useRef<Live>({
    viscosity,
    tilt,
    splash,
    width,
    height,
    value,
    onChange,
    unit,
  });
  live.current = { viscosity, tilt, splash, width, height, value, onChange, unit };

  const paint = () => {
    const { x, v, L } = sim.current;
    const { tilt: tiltAmount, width: gaugeWidth, height: gaugeHeight } = live.current;
    const angle = reduce.current
      ? 0
      : clamp(tiltAmount * v * TILT_GAIN, -TILT_MAX, TILT_MAX);
    const lean = (Math.tan((angle * Math.PI) / 180) * gaugeWidth) / 2;
    const top = 100 - x;
    if (liquid.current) {
      liquid.current.style.clipPath = `polygon(0 calc(${top}% + ${lean}px), 100% calc(${top}% - ${lean}px), 100% 100%, 0 100%)`;
    }
    if (marker.current) {
      marker.current.style.transform = `translateY(${((100 - L) * gaugeHeight) / 100}px)`;
    }
  };

  const say = () => {
    const level = Math.round(sim.current.L);
    const label = `${level}${live.current.unit}`;
    root.current?.setAttribute("aria-valuenow", String(level));
    if (textA.current) textA.current.textContent = label;
    if (textB.current) textB.current.textContent = label;
  };

  const tick = (now: number) => {
    const state = sim.current;
    const { viscosity: vis, splash: give } = live.current;
    const dt = state.last ? Math.min((now - state.last) / 1000, DT_MAX) : STEP_SECONDS;
    state.last = now;
    if (vis <= 0) {
      state.x = state.L;
      state.v = 0;
    } else {
      const spring = 1224 - 1044 * vis;
      const zeta = reduce.current ? 1 : 0.26 - 0.17 * vis;
      const damping = 2 * zeta * Math.sqrt(spring);
      const bounce = reduce.current ? 0 : give;
      for (let steps = Math.ceil(dt / STEP_SECONDS), step = dt / steps; steps > 0; steps -= 1) {
        state.v = state.v * Math.exp(-damping * step) + spring * (state.L - state.x) * step;
        state.x += state.v * step;
        if (state.x > 100) {
          state.x = 100;
          state.v = -state.v * bounce;
        } else if (state.x < 0) {
          state.x = 0;
          state.v = -state.v * bounce;
        }
      }
      if (!grip.current && Math.abs(state.L - state.x) < REST_POS && Math.abs(state.v) < REST_VEL) {
        state.x = state.L;
        state.v = 0;
      }
    }
    paint();
    const parked = !grip.current && state.x === state.L && state.v === 0;
    if (parked) {
      state.raf = 0;
      state.last = 0;
    } else {
      state.raf = requestAnimationFrame(tick);
    }
  };

  const wake = () => {
    if (!sim.current.raf) sim.current.raf = requestAnimationFrame(tick);
  };

  const setLevel = (level: number, instant?: boolean) => {
    const state = sim.current;
    state.L = clamp(level, 0, 100);
    if (instant) {
      state.x = state.L;
      state.v = 0;
    }
    say();
    wake();
  };

  useLayoutEffect(() => {
    if (value === undefined) return;
    if (grip.current && Math.round(sim.current.L) === value) return;
    setLevel(value, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduce.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    say();
    paint();
    const state = sim.current;
    return () => {
      media.removeEventListener("change", sync);
      cancelAnimationFrame(state.raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, tilt, showValue, interactive, disabled]);

  const levelAt = (clientY: number, current: Grip) =>
    clamp(
      ((current.rect.bottom - clientY) / current.scale / (root.current?.offsetHeight || current.rect.height)) *
        100,
      0,
      100,
    );

  const report = () => {
    const current = grip.current;
    const level = Math.round(sim.current.L);
    if (current && level !== current.sent) {
      current.sent = level;
      live.current.onChange?.(level);
    }
  };

  const down = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || disabled || grip.current || event.button !== 0) return;
    const element = root.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const scale = rect.height / (element.offsetHeight || rect.height) || 1;
    const markerY = rect.top + ((100 - sim.current.L) / 100) * rect.height;
    const next: Grip = {
      id: event.pointerId,
      rect,
      scale,
      band: Math.abs(event.clientY - markerY) <= BAND * scale,
      grab: null,
      at: sim.current.L,
      sent: Number.NaN,
    };
    grip.current = next;
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture can fail if the pointer already ended */
    }
    setHeld(true);
    if (next.band) {
      wake();
    } else {
      setLevel(levelAt(event.clientY, next));
      report();
    }
  };

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = grip.current;
    if (!current || current.id !== event.pointerId) return;
    const at = levelAt(event.clientY, current);
    if (current.band && current.grab === null) {
      current.grab = sim.current.L - at;
      return;
    }
    setLevel(at + (current.grab ?? 0));
    report();
  };

  const up = (event: { pointerId: number }, reason?: "escape" | "cancel") => {
    const current = grip.current;
    if (!current || current.id !== event.pointerId) return;
    grip.current = null;
    try {
      root.current?.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    setHeld(false);
    if (reason === "escape") {
      setLevel(current.at);
      live.current.onChange?.(Math.round(current.at));
    } else if (live.current.value !== undefined && Math.round(sim.current.L) !== live.current.value) {
      setLevel(live.current.value);
    }
    wake();
  };

  const key = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || disabled) return;
    if (event.key === "Escape") {
      if (grip.current) up({ pointerId: grip.current.id }, "escape");
      return;
    }
    const level = sim.current.L;
    const delta = event.shiftKey ? BIG : STEP;
    const steps: Record<string, number> = {
      ArrowUp: level + delta,
      ArrowRight: level + delta,
      ArrowDown: level - delta,
      ArrowLeft: level - delta,
      PageUp: level + BIG,
      PageDown: level - BIG,
      Home: 0,
      End: 100,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setLevel(next, true);
    live.current.onChange?.(Math.round(sim.current.L));
  };

  const corner = Math.min(radius, width / 2, height / 2);
  const label = `${Math.round(start)}${unit}`;

  return (
    <div
      ref={root}
      className={cn(
        "relative isolate inline-block overflow-clip box-border font-semibold leading-none tabular-nums outline-none select-none",
        interactive && "cursor-ns-resize touch-none",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
      role={interactive ? "slider" : "meter"}
      tabIndex={interactive && !disabled ? 0 : undefined}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(start)}
      aria-orientation={interactive ? "vertical" : undefined}
      aria-disabled={disabled || undefined}
      style={{
        width,
        height,
        borderRadius: corner,
        background: glassColor,
        fontSize: clamp(Math.round(width * 0.16), 12, 20),
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(event) => up(event)}
      onPointerCancel={(event) => up(event, "cancel")}
      onLostPointerCapture={(event) => up(event, "cancel")}
      onKeyDown={key}
    >
      {showValue ? (
        <span
          ref={textA}
          className="pointer-events-none absolute inset-0 grid place-items-center text-current/65"
          aria-hidden="true"
        >
          {label}
        </span>
      ) : null}
      <div
        ref={liquid}
        className="absolute inset-0"
        style={{
          background: liquidColor,
          clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)",
        }}
        aria-hidden="true"
      >
        {showValue ? (
          <span ref={textB} className="pointer-events-none absolute inset-0 grid place-items-center" style={{ color: onColor(liquidColor) }}>
            {label}
          </span>
        ) : null}
      </div>
      {ticks > 0 ? (
        <div
          className="pointer-events-none absolute right-0 bottom-0 h-full w-[22%]"
          style={{
            backgroundImage:
              "linear-gradient(to top, color-mix(in srgb, currentColor 22%, transparent) 0 1px, transparent 1px)",
            backgroundSize: `100% calc(100% / ${ticks})`,
            backgroundRepeat: "repeat-y",
            backgroundPosition: "bottom",
          }}
          aria-hidden="true"
        />
      ) : null}
      {interactive && !disabled ? (
        <div
          ref={marker}
          className={cn(
            "pointer-events-none absolute top-0 right-[10%] left-[10%] -mt-px h-0.5 rounded-full bg-current opacity-0 transition-opacity duration-150",
            held && "opacity-100",
          )}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
