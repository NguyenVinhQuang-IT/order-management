import { acceptCoCode, acceptNumberCode } from "@/lib/code-validators";
import type { CodePreview, CodeRule } from "@/types/process-codes";

const coRule: CodeRule = {
  message: "Mã CO không hợp lệ.",
  accept: acceptCoCode,
};

const numberRule: CodeRule = {
  message: "Số không hợp lệ.",
  accept: acceptNumberCode,
};

// Id cố định trong bảng process. Nhiều id có thể trỏ cùng một rule.
const rulesByProcessId: Partial<Record<number, CodeRule>> = {
  1: coRule,
  2: coRule,
  3: coRule,
  4: numberRule,
  5: numberRule,
};

export function processCodeRule(processId: number) {
  return rulesByProcessId[processId] ?? null;
}

export function acceptProcessCode(processId: number, line: string) {
  return processCodeRule(processId)?.accept(line) ?? null;
}

export function processCodeMessage(processId: number) {
  return processCodeRule(processId)?.message ?? "Mã không hợp lệ.";
}

export function previewProcessCodes(processId: number, raw: string): CodePreview | null {
  const rule = processCodeRule(processId);
  if (!rule) return null;
  const before = raw.replace(/\r\n/g, "\n");
  const seen = new Set<string>();
  const after = before
    .split("\n")
    .flatMap((line) => {
      const code = rule.accept(line);
      if (!code || seen.has(code)) return [];
      seen.add(code);
      return [code];
    })
    .join("\n");
  return { before, after };
}
