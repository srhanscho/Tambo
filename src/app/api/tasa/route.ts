import { NextResponse } from "next/server";
import { BRAND } from "@/config/brand";

// Tasa USD→COP en vivo para mostrar equivalencias. El escrow siempre se mueve en USDC:
// esta tasa es solo informativa. Si el proveedor falla, usamos la tasa de respaldo de la marca.

const SOURCE = "https://open.er-api.com/v6/latest/USD";

export async function GET() {
  try {
    const res = await fetch(SOURCE, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { result?: string; rates?: Record<string, number>; time_last_update_utc?: string };
    const rate = json.rates?.COP;
    if (json.result !== "success" || !rate || rate < 1000 || rate > 10000) throw new Error("Tasa fuera de rango");
    return NextResponse.json({ copPerUsd: Math.round(rate), source: "open.er-api.com", updatedAt: json.time_last_update_utc ?? null, live: true });
  } catch (e) {
    return NextResponse.json({ copPerUsd: BRAND.copPerUsd, source: "respaldo", updatedAt: null, live: false, error: (e as Error).message });
  }
}
