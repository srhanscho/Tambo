"use client";
import { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";

export type Tasa = { copPerUsd: number; live: boolean; source: string; updatedAt: string | null };

const FALLBACK: Tasa = { copPerUsd: BRAND.copPerUsd, live: false, source: "respaldo", updatedAt: null };
let memo: Promise<Tasa> | null = null;

/** Pide la tasa una sola vez por sesión y la comparte entre componentes. */
export function fetchTasa(): Promise<Tasa> {
  memo ??= fetch("/api/tasa")
    .then((r) => (r.ok ? (r.json() as Promise<Tasa>) : FALLBACK))
    .catch(() => FALLBACK);
  return memo;
}

export function useTasa(): Tasa {
  const [tasa, setTasa] = useState<Tasa>(FALLBACK);
  useEffect(() => {
    let alive = true;
    fetchTasa().then((t) => alive && setTasa(t));
    return () => {
      alive = false;
    };
  }, []);
  return tasa;
}
