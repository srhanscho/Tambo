"use client";
import { cop } from "@/lib/format";
import { useTasa } from "@/lib/useTasa";

/** Muestra la tasa del día. Si no hay conexión, avisa que es la tasa de referencia. */
export function TasaChip({ className = "" }: { className?: string }) {
  const t = useTasa();
  return (
    <p className={`text-xs text-noche/60 ${className}`} title={t.updatedAt ?? undefined}>
      1 USD ≈ {cop(t.copPerUsd)} · {t.live ? "tasa del día" : "tasa de referencia"}
    </p>
  );
}
