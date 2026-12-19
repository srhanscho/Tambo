"use client";
import { useEffect, useState } from "react";
import { getMode, type Mode } from "@/lib/escrow";
import { useWallet } from "@/lib/stellar/wallet";

/** Dice si las acciones van a la testnet de verdad o se simulan para el demo. */
export function ModeBadge() {
  const address = useWallet();
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    getMode().then(setMode);
  }, [address]);
  if (!mode) return null;
  return mode.real ? (
    <span className="chip border-manglar bg-manglar/10 text-manglar">● Stellar Testnet en vivo</span>
  ) : (
    <span className="chip border-mango bg-mango/20" title={mode.reason}>
      ● Modo demo · {mode.reason}
    </span>
  );
}
