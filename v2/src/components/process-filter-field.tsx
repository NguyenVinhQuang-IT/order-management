"use client";

import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxClear, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor, } from "@/components/ui/combobox";
import type { ProcessFilterFieldProps } from "@/types/process-filter-field";

export function ProcessFilterField({ processes, value, onValueChange }: ProcessFilterFieldProps) {
  const anchor = useComboboxAnchor();

  function processLabel(id: string) {
    return processes.find((item) => item.id === id)?.name ?? id;
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-medium text-[#171717]">Công đoạn</span>
      <Combobox
        items={processes.map((item) => item.id)}
        multiple
        value={value}
        onValueChange={onValueChange}
        itemToStringLabel={processLabel}
      >
        <ComboboxChips
          ref={anchor}
          className="w-full min-h-10 border-[#e6e6e6] bg-white pr-1"
        >
          <ComboboxValue>
            {value.map((id) => (
              <ComboboxChip key={id} className="max-w-full">
                <span className="truncate">{processLabel(id)}</span>
              </ComboboxChip>
            ))}
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={value.length ? "" : "Chọn công đoạn"}
            aria-label="Lọc theo công đoạn"
          />
          <ComboboxClear aria-label="Xóa công đoạn đã chọn" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>Không có công đoạn khớp.</ComboboxEmpty>
          <ComboboxList>
            {(id: string) => (
              <ComboboxItem key={id} value={id}>
                <span className="min-w-0">{processLabel(id)}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
