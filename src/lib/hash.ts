const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

export async function sha256Hex(data: ArrayBuffer | string): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
  return toHex(await crypto.subtle.digest("SHA-256", bytes));
}

export async function sha256File(file: File): Promise<string> {
  return sha256Hex(await file.arrayBuffer());
}

// Hash con forma de transacción para el modo simulado (sin wallet o sin API key).
export async function fakeTxHash(seed = ""): Promise<string> {
  const rnd = crypto.getRandomValues(new Uint8Array(16));
  return sha256Hex(seed + toHex(rnd.buffer) + Date.now());
}
