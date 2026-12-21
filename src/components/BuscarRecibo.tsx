"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { esHashTx } from "@/lib/stellar/recibo";
import { Icon } from "./Icon";

/** Pega el hash de una transacción (o el enlace del recibo) y abre su verificación en Stellar. */
export function BuscarRecibo() {
  const router = useRouter();
  const [valor, setValor] = useState("");
  const hash = (valor.trim().match(/[0-9a-f]{64}/i)?.[0] ?? "").toLowerCase();
  const listo = esHashTx(hash);
  return (
    <form
      className="card space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) router.push(`/verificar/recibo/${hash}`);
      }}
    >
      <label htmlFor="hash-recibo" className="flex items-center gap-2 font-display text-lg font-bold">
        <Icon name="file" size={20} /> Verificar un recibo
      </label>
      <input
        id="hash-recibo"
        className="input font-mono text-sm"
        placeholder="Pega el hash o el enlace del recibo"
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        aria-invalid={valor.length > 0 && !listo}
      />
      {valor.length > 0 && !listo && <p className="text-sm text-coral">Un hash de Stellar tiene 64 caracteres (0-9 y a-f).</p>}
      <button className="btn-dark w-full" disabled={!listo}>
        Consultar en Stellar <Icon name="arrow" size={18} />
      </button>
    </form>
  );
}
