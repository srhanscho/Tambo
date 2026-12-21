"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Icon } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { useDB } from "@/lib/store";
import { verificarOrg, type SelloCheck } from "@/lib/stellar/sello";
import { contratoActivo, orgSymbol } from "@/lib/stellar/selloContract";
import { STELLAR } from "@/lib/stellar/config";
import { explorerAccount, explorerContract, shortHash } from "@/lib/format";
import type { Org } from "@/lib/types";
import { IconoCaribe } from "@/components/Ilustracion";
import { BuscarRecibo } from "@/components/BuscarRecibo";

// Verificador público: cualquiera escribe el nombre de una organización y Tambó
// consulta la cuenta de la fundación en Horizon (testnet). No pide wallet ni datos personales.
export default function VerificarPage() {
  const d = useDB();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Org | null>(null);
  const [check, setCheck] = useState<(SelloCheck & { via: string }) | null>(null);
  const [loading, setLoading] = useState(false);

  const term = q.trim().toLowerCase();
  const matches = term ? d.orgs.filter((o) => o.name.toLowerCase().includes(term) || o.slug.includes(term)) : d.orgs;

  async function verify(org: Org) {
    setPicked(org);
    setCheck(null);
    setLoading(true);
    setCheck(await verificarOrg(org));
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Mascota pose="investiga" size={88} alt="" />
        <div>
          <h1 className="title">Verificar un Sello</h1>
          <p className="text-sm text-noche/70">Comprueba en Stellar si una organización tiene el Sello {BRAND.program} vigente.</p>
        </div>
      </div>

      <label className="block">
        <span className="sr-only">Nombre de la organización</span>
        <input className="input" placeholder="Ej: Colectivo Río Vivo" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      <ul className="space-y-2" aria-label="Organizaciones">
        {matches.map((o) => (
          <li key={o.slug}>
            <button onClick={() => verify(o)} className={`soft-card flex w-full items-center gap-3 p-4 text-left ${picked?.slug === o.slug ? "ring-2 ring-mango" : ""}`}>
              <Icon name="seal" className={o.sello ? "text-caribe" : "text-noche/30"} />
              <span className="flex-1">
                <b className="block">{o.name}</b>
                <span className="text-xs text-noche/60">{o.municipio} · {o.sello ? "Tiene sello" : "Sin sello todavía"}</span>
              </span>
              <Icon name="right" size={16} />
            </button>
          </li>
        ))}
        {matches.length === 0 && <li className="flex items-center gap-3 text-sm text-noche/60"><IconoCaribe nombre="futbol" size={48} /> No encontramos esa organización.</li>}
      </ul>

      {picked && (
        <section className="card space-y-3 text-sm" aria-live="polite">
          <p className="font-display text-lg font-bold">{picked.name}</p>
          {loading ? (
            <p>Consultando {contratoActivo() ? "el contrato del Sello" : `la cuenta de ${BRAND.foundation}`} en testnet…</p>
          ) : check?.ok ? (
            <p className="rounded-2xl bg-caribe p-3 font-bold text-noche">
              {check.via === "contrato" ? "Verificado: el contrato del Sello Renova lo tiene vigente." : "Verificado: la entrada existe y el hash coincide."}
            </p>
          ) : (
            <p className="rounded-2xl bg-mango/30 p-3">{check?.reason}</p>
          )}
          {contratoActivo() && (
            <p className="text-xs text-noche/60">
              Consulta: <span className="font-mono">verificar({orgSymbol(picked.slug)})</span> en el{" "}
              <a className="underline" href={explorerContract(STELLAR.selloContract)} target="_blank" rel="noreferrer">contrato {shortHash(STELLAR.selloContract, 4)}</a>
            </p>
          )}
          {picked.sello && (
            <dl className="grid grid-cols-[90px_1fr] gap-1 font-mono text-xs break-all">
              <dt className="font-sans font-bold">Entrada</dt>
              <dd>{picked.sello.dataKey}</dd>
              <dt className="font-sans font-bold">Hash</dt>
              <dd>{shortHash(picked.sello.dataValue, 10)}</dd>
              {picked.sello.issuer && (
                <>
                  <dt className="font-sans font-bold">Emisor</dt>
                  <dd><a className="underline" href={explorerAccount(picked.sello.issuer)} target="_blank" rel="noreferrer">{shortHash(picked.sello.issuer, 8)}</a></dd>
                </>
              )}
            </dl>
          )}
          <Link className="btn-ghost" href={`/sello/${picked.slug}`}>Ver ficha del sello</Link>
        </section>
      )}
      <BuscarRecibo />
    </div>
  );
}
