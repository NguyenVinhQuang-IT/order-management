"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useAnimation, useReducedMotion } from "motion/react";
import { Input } from "@/components/ui/input";
import { LiquidTabs } from "@/components/ovio/liquid-tabs/liquid-tabs";
import { createOrder } from "@/lib/order-api";
import { acceptProcessCode, processCodeMessage } from "@/lib/process-codes";
import { cn } from "@/lib/utils";
import type { CodeAddFieldsProps } from "@/types/code-add-fields";
import { entryFieldClass, ListEntry } from "./fields";

const FLASH_MS = 180;
const ADD_TABS = ["Thêm thủ công", "Thêm với máy quét"];

export function CodeAddFields({
  listLabel,
  listValue,
  onListChange,
  placeholder,
  scanPlaceholder,
  processId,
  note,
  onNote,
  onAdded,
  addMethod,
  onAddMethodChange,
}: CodeAddFieldsProps) {
  const [addTab, setAddTab] = useState(addMethod === "scan" ? 1 : 0);
  const selectedTab = addMethod === "scan" ? 1 : addMethod === "manual" ? 0 : addTab;
  const [scanCode, setScanCode] = useState("");
  const [panelHeight, setPanelHeight] = useState(0);
  const [clipPanel, setClipPanel] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const skipHeightAnimation = useRef(true);
  const reducedMotion = useReducedMotion();

  function selectTab(index: number) {
    setAddTab(index);
    onAddMethodChange?.(index === 1 ? "scan" : "manual");
  }

  useLayoutEffect(() => {
    const node = panelRef.current;
    if (!node) return;
    const heightRef = { current: 0 };
    const apply = (next: number) => {
      if (next === heightRef.current) return;
      heightRef.current = next;
      if (skipHeightAnimation.current) skipHeightAnimation.current = false;
      else setClipPanel(true);
      setPanelHeight(next);
    };
    apply(node.scrollHeight);
    const observer = new ResizeObserver(() => apply(node.scrollHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [selectedTab]);

  return (
    <div className="flex flex-col gap-3">
      <LiquidTabs
        tabs={ADD_TABS}
        value={selectedTab}
        variant="toy"
        onValueChange={selectTab}
        label="Cách thêm đơn"
        className="gap-0 overflow-x-hidden"
      />
      <motion.div
        initial={false}
        animate={{ height: panelHeight }}
        transition={reducedMotion || !clipPanel ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        onAnimationComplete={() => setClipPanel(false)}
        className={clipPanel ? "overflow-hidden" : undefined}
      >
        <div ref={panelRef}>
          {selectedTab === 0 ? (
            <ListEntry label={listLabel} value={listValue} onChange={onListChange} placeholder={placeholder} uppercase resizable={false} />
          ) : (
            <ScanCodeEntry
              value={scanCode}
              placeholder={scanPlaceholder}
              processId={processId}
              note={note}
              onChange={setScanCode}
              onNote={onNote}
              onAdded={onAdded}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

function ScanCodeEntry({
  value,
  placeholder,
  processId,
  note,
  onChange,
  onNote,
  onAdded,
}: {
  value: string;
  placeholder: string;
  processId: string;
  note: string;
  onChange: (value: string) => void;
  onNote: (value: string) => void;
  onAdded?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const flashRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const [tone, setTone] = useState<"idle" | "ok" | "bad">("idle");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const shake = useAnimation();
  const reducedMotion = useReducedMotion();
  const locked = pending;

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (flashRef.current != null) window.clearTimeout(flashRef.current);
    };
  }, []);

  function showFailure(text: string) {
    setTone("bad");
    setMessage(text);
    inputRef.current?.blur();
    if (!reducedMotion) {
      void shake.start({ x: [0, -8, 8, -6, 6, -3, 3, 0], transition: { duration: 0.42 } });
    }
  }

  async function submit() {
    if (busyRef.current) return;
    const id = Number(processId);
    if (!Number.isInteger(id) || id <= 0) {
      if (value.trim() === "") return;
      showFailure("Chọn công đoạn.");
      return;
    }
    const code = acceptProcessCode(id, value);
    if (!code) {
      if (value.trim() === "") return;
      showFailure(processCodeMessage(id));
      return;
    }
    busyRef.current = true;
    setPending(true);
    setTone("idle");
    setMessage("");
    try {
      await createOrder({ code, processId: id, note: note.trim() });
    } catch (reason) {
      busyRef.current = false;
      setPending(false);
      showFailure(reason instanceof Error && reason.message ? reason.message : "Có lỗi xảy ra");
      return;
    }
    busyRef.current = false;
    setPending(false);
    if (note.trim()) onNote("");
    onAdded?.();
    onChange("");
    setTone("ok");
    inputRef.current?.focus();
    if (flashRef.current != null) window.clearTimeout(flashRef.current);
    flashRef.current = window.setTimeout(() => {
      flashRef.current = null;
      setTone((current) => (current === "ok" ? "idle" : current));
    }, FLASH_MS);
  }

  return (
    <label className="flex flex-col gap-2 text-sm">
      Mã quét
      <motion.div animate={shake}>
        <Input
          ref={inputRef}
          value={value}
          placeholder={placeholder}
          spellCheck={false}
          readOnly={locked}
          onChange={(event) => {
            onChange(event.target.value.toUpperCase());
            if (tone !== "idle") {
              setTone("idle");
              setMessage("");
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            void submit();
          }}
          className={cn(
            entryFieldClass,
            tone === "ok" && "border-[#16803c] bg-[#e7f6ec] focus-visible:border-[#16803c] focus-visible:ring-[#16803c]/30",
            tone === "bad" && "border-red-600 bg-red-50 text-red-600 focus-visible:border-red-600 focus-visible:ring-red-600/30",
          )}
        />
      </motion.div>
      {message ? <span className="text-[13px] text-red-600">{message}</span> : null}
    </label>
  );
}
