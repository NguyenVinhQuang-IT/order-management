"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { OrderAddFailure } from "@/types/orders";

const startedRuns = new Set<string>();

export function OrderAddUptime({
  runId,
  codes,
  onAdd,
  onDone,
}: {
  runId: string;
  codes: string[];
  onAdd: (code: string) => Promise<void>;
  onDone: (failed: OrderAddFailure[]) => void;
}) {
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState<Array<OrderAddFailure & { index: number }>>([]);
  const onAddRef = useRef(onAdd);
  const onDoneRef = useRef(onDone);
  onAddRef.current = onAdd;
  onDoneRef.current = onDone;

  useEffect(() => {
    if (startedRuns.has(runId)) return;
    startedRuns.add(runId);
    const failures: Array<OrderAddFailure & { index: number }> = [];
    async function run() {
      for (let index = 0; index < codes.length; index += 1) {
        const code = codes[index] ?? "";
        try {
          await onAddRef.current(code);
        } catch (reason) {
          failures.push({
            index,
            code,
            message: reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra",
          });
        }
        setFailed([...failures]);
        setDone(index + 1);
      }
      onDoneRef.current(failures.map(({ code, message }) => ({ code, message })));
    }
    void run();
  }, [codes, runId]);

  const failedAt = new Set(failed.map((item) => item.index));

  return (
    <div className="flex h-8 w-full items-stretch gap-px" aria-label={`${done}/${codes.length}`}>
      {codes.map((code, index) => {
        const state = index >= done ? "pending" : failedAt.has(index) ? "bad" : "ok";
        return (
          <span
            className={cn(
              "min-w-0 flex-1 rounded-[2px]",
              state === "pending" && "bg-white/25",
              state === "ok" && "bg-success",
              state === "bad" && "bg-destructive",
            )}
            key={`${code}-${index}`}
            title={state === "bad" ? `${code}: ${failed.find((item) => item.index === index)?.message ?? ""}` : code}
          />
        );
      })}
    </div>
  );
}
