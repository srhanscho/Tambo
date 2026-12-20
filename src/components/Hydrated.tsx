"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** El demo guarda su estado en el navegador: pintamos solo después de hidratar para evitar diferencias con el servidor. */
export function Hydrated({ children, fallback = <div className="py-20 text-center text-noche/50">Afinando los tambores…</div> }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return <>{ready ? children : fallback}</>;
}
