import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const entryFieldClass =
  "h-10 rounded-lg border-[#e6e6e6] bg-white px-3 text-[13px] text-[#171717] shadow-none md:text-[13px]";

export const CO_CODES_PLACEHOLDER = "CO26090405992\nCO26090405991\nCO26090405990";
export const PD_CODES_PLACEHOLDER = "PD001\nPD002\nPD003";
export const SO_CODES_PLACEHOLDER = "SO26090405992\nSO26090405991\nSO26090405990";
export const SHOE_PLACEHOLDER = "Hình thể 01\nHình thể 02\nHình thể 03";

const LIST_HINT = "Mỗi dòng một giá trị. Tối đa 200 một lần.";

export function TextEntry({
  label,
  value,
  onChange,
  placeholder,
  uppercase = false,
  digits = false,
  disabled = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  uppercase?: boolean;
  digits?: boolean;
  disabled?: boolean
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      {label}
      <Input
        value={value}
        placeholder={placeholder}
        inputMode={digits ? "numeric" : "text"}
        disabled={disabled}
        spellCheck={false}
        onChange={(event) => {
          let next = event.target.value;
          if (digits) next = next.replace(/\D/g, "");
          else if (uppercase) next = next.toUpperCase();
          onChange(next);
        }}
        className={entryFieldClass}
      />
    </label>
  );
}

export function ListEntry({
  label,
  value,
  onChange,
  placeholder,
  hint = LIST_HINT,
  uppercase = false,
  resizable = true,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  uppercase?: boolean;
  resizable?: boolean;
  className?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      {label}
      <textarea
        value={value}
        placeholder={placeholder}
        rows={5}
        spellCheck={false}
        onChange={(event) =>
          onChange(uppercase ? event.target.value.toUpperCase() : event.target.value)
        }
        className={cn(
          "min-h-28 rounded-lg border border-[#e6e6e6] bg-white px-3 py-2 text-[13px] text-[#171717] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          resizable ? "resize-y" : "resize-none",
          className,
        )}
      />
      <span className="text-[12px] leading-5 text-[#737373]">{hint}</span>
    </label>
  );
}

export function NoteEntry({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextEntry label="Ghi chú" value={value} onChange={onChange} placeholder="Không bắt buộc" />
  );
}

export function SecondsEntry(_props: {
  value: string;
  onChange: (value: string) => void;
}) {
  return null;
}
