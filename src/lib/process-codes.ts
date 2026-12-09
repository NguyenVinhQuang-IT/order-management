import { acceptBpCode, acceptCoCode, acceptNonEmptyCode, acceptNumberCode, acceptPdCode, acceptSoCode, acceptStoredNumberCode } from "@/lib/code-validators";
import type { CodePreview, CodeRule } from "@/types/process-codes";

const coRule: CodeRule = {
  message: "Mã CO không hợp lệ.",
  accept: acceptCoCode,
};

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

function twoRandomDigits() {
  const bytes = new Uint8Array(1);
  do crypto.getRandomValues(bytes);
  while (bytes[0] >= 200);
  return String(bytes[0] % 100).padStart(2, "0");
}

export function numberStoredCode(integer: string, createdAt: Date) {
  const shifted = new Date(createdAt.getTime() + VN_OFFSET_MS);
  const minute = String(shifted.getUTCMinutes()).padStart(2, "0");
  const second = String(shifted.getUTCSeconds()).padStart(2, "0");
  const whole = integer.replace(/^0+(?=\d)/, "");
  return `${whole}.0000${minute}${second}${twoRandomDigits()}`;
}

const soRule: CodeRule = {
  message: "Mã SO không hợp lệ.",
  accept: acceptSoCode,
};

const bpRule: CodeRule = {
  message: "Mã BP không hợp lệ.",
  accept: acceptBpCode,
};

const pdRule: CodeRule = {
  message: "Mã PD không hợp lệ.",
  accept: acceptPdCode,
};

const nonEmptyRule: CodeRule = {
  message: "Hình thể giày không được để trống.",
  accept: acceptNonEmptyCode,
};

const brandRule: CodeRule = {
  message: "Tên thương hiệu không được để trống.",
  accept: acceptNonEmptyCode,
};

const numberRule: CodeRule = {
  message: "Số không hợp lệ.",
  accept: acceptNumberCode,
  acceptStored: acceptStoredNumberCode,
  store: numberStoredCode,
};

// Id cố định trong bảng process. Nhiều id có thể trỏ cùng một rule.
const rulesByProcessId: Partial<Record<number, CodeRule>> = {
  1: coRule,
  2: coRule,
  3: coRule,
  4: numberRule,
  5: numberRule,
  6: coRule,
  7: coRule,
  8: coRule,
  9: coRule,
  10: soRule,
  11: bpRule,
  12: coRule,
  13: nonEmptyRule,
  14: pdRule,
  15: nonEmptyRule,
  16: coRule,
  17: brandRule,
  18: pdRule,
  19: coRule,
  20: soRule,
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

export function storedProcessCode(processId: number, line: string, createdAt: Date) {
  const rule = processCodeRule(processId);
  if (!rule?.store) return null;
  const integer = rule.accept(line);
  if (!integer) return null;
  return rule.store(integer, createdAt);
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
