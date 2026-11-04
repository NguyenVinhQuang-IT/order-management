"use client";

import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxClear, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor, } from "@/components/ui/combobox";
import type { CardFilterFieldProps } from "@/types/card-filter-field";

export function CardFilterField({ cards, value, onValueChange }: CardFilterFieldProps) {
  const anchor = useComboboxAnchor();

  function cardLabel(id: string) {
    const employee = cards.find((item) => item.id === id);
    return employee ? `${employee.id} ${employee.name}` : id;
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-medium text-[#171717]">Số thẻ</span>
      <Combobox
        items={cards.map((card) => card.id)}
        multiple
        value={value}
        onValueChange={onValueChange}
        itemToStringLabel={cardLabel}
      >
        <ComboboxChips
          ref={anchor}
          className="w-full min-h-10 border-[#e6e6e6] bg-white pr-1"
        >
          <ComboboxValue>
            {value.map((id) => (
              <ComboboxChip key={id} className="tabular-nums">
                {id}
              </ComboboxChip>
            ))}
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={value.length ? "" : "Chọn số thẻ"}
            aria-label="Lọc theo số thẻ"
          />
          <ComboboxClear aria-label="Xóa số thẻ đã chọn" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>Không có số thẻ khớp.</ComboboxEmpty>
          <ComboboxList>
            {(id: string) => {
              const employee = cards.find((item) => item.id === id);
              return (
                <ComboboxItem key={id} value={id}>
                  <span className="font-medium tabular-nums">{id}</span>
                  <span className="text-[#737373]">{employee?.name}</span>
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
