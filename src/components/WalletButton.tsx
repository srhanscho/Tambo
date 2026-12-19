"use client";
import { useState } from "react";
import { connectWallet, disconnectWallet, useWallet } from "@/lib/stellar/wallet";
import { shortHash } from "@/lib/format";

export function WalletButton() {
  const address = useWallet();
  const [err, setErr] = useState("");
  if (address)
    return (
      <button className="btn-ghost text-sm" onClick={disconnectWallet} title="Desconectar">
        <span className="h-2 w-2 rounded-full bg-manglar" /> {shortHash(address, 4)}
      </button>
    );
  return (
    <div className="flex flex-col items-end">
      <button
        className="btn-mango text-sm"
        onClick={() => connectWallet().then(() => setErr("")).catch((e: Error) => setErr(e.message))}
      >
        Conectar wallet
      </button>
      {err && <span className="mt-1 max-w-60 text-right text-xs text-coral">{err}</span>}
    </div>
  );
}
