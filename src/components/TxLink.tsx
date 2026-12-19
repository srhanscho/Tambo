import { explorerTx, shortHash } from "@/lib/format";

export function TxLink({ hash, simulated, label }: { hash?: string; simulated?: boolean; label?: string }) {
  if (!hash) return null;
  if (simulated)
    return (
      <span className="chip bg-noche/5 font-mono" title="Transacción simulada (modo demo)">
        {label ? `${label} ` : ""}
        {shortHash(hash)} · prueba
      </span>
    );
  return (
    <a href={explorerTx(hash)} target="_blank" rel="noreferrer" className="chip bg-caribe/10 font-mono text-noche hover:underline">
      {label ? `${label} ` : ""}
      {shortHash(hash)} ↗
    </a>
  );
}
