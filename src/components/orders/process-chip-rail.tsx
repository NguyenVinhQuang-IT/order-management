"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type ProcessChip = {
  id: string;
  label: string;
};

export function ProcessChipRail({
  options,
  value,
  onChange,
}: {
  options: ProcessChip[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [viewportRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const sync = useCallback(() => {
    if (!embla) return;
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    sync();
    embla.on("select", sync);
    embla.on("reInit", sync);
    embla.on("scroll", sync);
    return () => {
      embla.off("select", sync);
      embla.off("reInit", sync);
      embla.off("scroll", sync);
    };
  }, [embla, sync]);

  return (
    <div className="flex items-center gap-2 select-none">
      <button
        type="button"
        aria-label="Công đoạn phía trước"
        disabled={!canPrev}
        onClick={() => embla?.scrollPrev()}
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#e4e4e4] bg-white text-[#171717] disabled:opacity-35"
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <div ref={viewportRef} className="min-w-0 flex-1 overflow-hidden">
        <div className="flex gap-2">
          {options.map((option, index) => {
            const selected = option.id === value;
            return (
              <button
                key={option.id || "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  onChange(option.id);
                  embla?.scrollTo(index);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-[13px] whitespace-nowrap",
                  selected
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#e4e4e4] bg-white text-[#171717] hover:border-[#cfcfcf]",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
      <button
        type="button"
        aria-label="Công đoạn phía sau"
        disabled={!canNext}
        onClick={() => embla?.scrollNext()}
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#e4e4e4] bg-white text-[#171717] disabled:opacity-35"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  );
}
