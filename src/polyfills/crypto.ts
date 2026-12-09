"use client";

// randomUUID chỉ có trên HTTPS hoặc localhost. HTTP theo IP thì hàm này không tồn tại.
function uuidV4() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function randomId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return uuidV4();
}

function installRandomUUID() {
  if (typeof crypto === "undefined" || typeof crypto.randomUUID === "function") return;
  const value = () => uuidV4();
  try {
    Object.defineProperty(crypto, "randomUUID", { value, configurable: true, writable: true });
  } catch {
    try {
      // @ts-ignore
      crypto.randomUUID = value;
    } catch {
      // Không gán được lên crypto. randomId() vẫn tạo được id.
    }
  }
}

installRandomUUID();

export function CryptoPolyfill() {
  return null;
}
