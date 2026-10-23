import { acceptCoCode } from "@/lib/code-validators";

export function previewXepBanNhanDonCodes(raw: string) {
  const before = raw.replace(/\r\n/g, "\n");
  const seen = new Set<string>();
  const after = before
    .split("\n")
    .flatMap((line) => {
      const code = acceptCoCode(line);
      if (!code || seen.has(code)) return [];
      seen.add(code);
      return [code];
    })
    .join("\n");
  return { before, after };
}
