"use client";
import { useEffect, useState } from "react";
import { getMode, type Mode } from "@/lib/escrow";
import { useWallet } from "@/lib/stellar/wallet";

/** Dice si las acciones van a la testnet de verdad o se simulan para el demo. */
export function ModeBadge() {
  const address = useWallet();
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    let alive = true;
    getMode()
      .catch((e: Error): Mode => ({ real: false, configured: true, address, reason: e.message }))
      .then((m) => alive && setMode(m));
    return () => {
      alive = false;
    };
  }, [address]);
  if (!mode) return null;
  // Hay credenciales, así que nada se simula: solo falta lo que dice el motivo.
  if (!mode.real && mode.configured) return <span className="chip border-coral bg-coral/15">● {mode.reason}</span>;
  return mode.real ? (
    <span className="chip border-caribe bg-caribe/10 text-noche">● Conectado a Stellar Testnet</span>
  ) : (
    <span className="chip border-mango bg-mango/20" title={mode.reason}>
      ● Modo de prueba con datos de ejemplo
    </span>
  );
}
