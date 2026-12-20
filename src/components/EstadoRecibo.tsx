"use client";
import { useEffect, useState } from "react";
import { verificarRecibo, type ReciboCheck } from "@/lib/stellar/recibo";
import { Icon, type IconName } from "./Icon";

const UI: Record<ReciboCheck["estado"] | "cargando", { texto: string; icono: IconName; cls: string }> = {
  cargando: { texto: "Consultando Stellar…", icono: "refresh", cls: "bg-[var(--color-fill)] animate-pulse" },
  confirmado: { texto: "Confirmado en Stellar", icono: "seal", cls: "bg-caribe text-noche" },
  fallido: { texto: "La transacción falló en Stellar", icono: "alert", cls: "bg-coral text-noche" },
  "no-encontrado": { texto: "No aparece en Stellar testnet", icono: "alert", cls: "bg-coral text-noche" },
  prueba: { texto: "Aporte de prueba: no viaja a Stellar", icono: "flask", cls: "bg-mango text-noche" },
  "sin-red": { texto: "Sin conexión con Stellar ahora", icono: "clock", cls: "bg-mango text-noche" },
};

/** Consulta la transacción del recibo y muestra el resultado. */
export function useEstadoRecibo(hash: string, simulado = false) {
  const [check, setCheck] = useState<ReciboCheck | null>(null);
  useEffect(() => {
    let vivo = true;
    verificarRecibo(hash, simulado).then((c) => vivo && setCheck(c));
    return () => {
      vivo = false;
    };
  }, [hash, simulado]);
  return check;
}

export function EstadoRecibo({ check, className = "" }: { check: ReciboCheck | null; className?: string }) {
  const ui = UI[check?.estado ?? "cargando"];
  return (
    <span role="status" className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold ${ui.cls} ${className}`}>
      <Icon name={ui.icono} size={15} /> {ui.texto}
    </span>
  );
}
