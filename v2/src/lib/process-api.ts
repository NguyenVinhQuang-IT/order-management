import type { ApiEnvelope } from "@/types/api";

export async function saveProcessSeconds(items: { id: number; seconds: string }[]) {
  const response = await fetch("/api/processes", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      items: items.map((item) => ({ id: item.id, seconds: item.seconds })),
    }),
  });
  const body = (await response.json()) as ApiEnvelope;
  if (body.status !== "success") throw new Error(body.message || "Có lỗi xảy ra");
  return body.message;
}
