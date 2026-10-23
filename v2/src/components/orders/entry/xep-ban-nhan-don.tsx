"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { LiquidTabs } from "@/components/ovio/liquid-tabs/liquid-tabs";
import { cn } from "@/lib/utils";
import { CO_CODES_PLACEHOLDER, ListEntry, NoteEntry, SecondsEntry, TextEntry } from "./fields";
import type { EntryPanelProps } from "./types";

const ADD_TABS = ["Thêm thủ công", "Thêm với máy quét"];

export function XepBanNhanDonFields({
  mode,
  code,
  note,
  seconds,
  onCode,
  onNote,
  onSeconds,
  className,
  addMethod,
  onAddMethodChange,
}: EntryPanelProps & { className?: string }) {
  const [addTab, setAddTab] = useState(addMethod === "scan" ? 1 : 0);
  const selectedTab = addMethod === "scan" ? 1 : addMethod === "manual" ? 0 : addTab;

  function selectTab(index: number) {
    setAddTab(index);
    onAddMethodChange?.(index === 1 ? "scan" : "manual");
  }
  const [scanCode, setScanCode] = useState("");
  const [panelHeight, setPanelHeight] = useState(0);
  const [clipPanel, setClipPanel] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const skipHeightAnimation = useRef(true);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const next = panelRef.current?.scrollHeight ?? 0;
    if (skipHeightAnimation.current) {
      skipHeightAnimation.current = false;
      setPanelHeight(next);
      return;
    }
    setClipPanel(true);
    setPanelHeight(next);
  }, [selectedTab]);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {mode === "edit" ? (
        <TextEntry label="Mã CO" value={code} onChange={onCode} placeholder="CO26090405992" uppercase disabled={true} />
      ) : (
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
                <ListEntry label="Danh sách mã đơn" value={code} onChange={onCode} placeholder={CO_CODES_PLACEHOLDER} uppercase resizable={false} />
              ) : (
                <TextEntry label="Mã quét" value={scanCode} onChange={setScanCode} placeholder="CO26090405992" uppercase />
              )}
            </div>
          </motion.div>
        </div>
      )}
      {mode === "edit" ? <SecondsEntry value={seconds} onChange={onSeconds} /> : null}
      <NoteEntry value={note} onChange={onNote} />
    </div>
  );
}
