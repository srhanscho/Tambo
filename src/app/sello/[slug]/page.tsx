"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";
import { PicoSeal } from "@/components/PicoSeal";
import { TxLink } from "@/components/TxLink";
import { useDB } from "@/lib/store";
import { verificarOrg, type SelloCheck } from "@/lib/stellar/sello";
import { explorerAccount } from "@/lib/format";
import { Icon } from "@/components/Icon";
import { IconoCaribe } from "@/components/Ilustracion";

export default function SelloPage() {
  const { slug } = useParams<{ slug: string }>();
  const d = useDB();
  const org = d.orgs.find((o) => o.slug === slug);
  const [check, setCheck] = useState<SelloCheck | null>(null);
  useEffect(() => {
    if (org?.sello) verificarOrg(org).then(setCheck);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [org?.sello]);
  if (!org) return <p>Organización no encontrada.</p>;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PicoSeal org={org} />
      <Link href={`/impacto/${org.slug}`} className="btn-ghost">Ver el impacto de {org.name}</Link>
      {!org.sello ? (
        <p className="card flex items-center gap-3"><IconoCaribe nombre="libro" size={56} className="shrink-0" /> Esta organización todavía no tiene el Sello {BRAND.program}. Está haciendo su formación.</p>
      ) : (
        <div className="card space-y-3 text-sm">
          <p className="font-display text-xl font-bold">Verificación en Stellar</p>
          {check === null ? (
            <p>Consultando la cadena…</p>
          ) : check.ok ? (
            <p className="flex items-center gap-2 rounded-2xl bg-caribe p-3 font-bold text-noche"><Icon name="seal" size={18} /> Verificado en Stellar: {BRAND.foundation} lo tiene vigente.</p>
          ) : (
            <p className="flex items-center gap-2 rounded-2xl bg-mango/40 p-3"><Icon name="alert" size={18} /> {check.reason}</p>
          )}
          <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-1 font-mono text-xs break-all">
            <dt className="font-sans font-bold">Entrada</dt>
            <dd>{org.sello.dataKey}</dd>
            <dt className="font-sans font-bold">Hash</dt>
            <dd>{org.sello.dataValue}</dd>
            <dt className="font-sans font-bold">Emitido</dt>
            <dd>{new Date(org.sello.issuedAt).toLocaleString("es-CO")}</dd>
            {org.sello.issuer && (
              <>
                <dt className="font-sans font-bold">Emisor</dt>
                <dd>
                  <a className="text-noche underline" href={explorerAccount(org.sello.issuer)} target="_blank" rel="noreferrer">{org.sello.issuer}</a>
                </dd>
              </>
            )}
          </dl>
          <TxLink hash={org.sello.txHash === "seed" ? undefined : org.sello.txHash} simulated={org.sello.simulated} label="transacción" />
          <p className="text-noche/60">El sello es una entrada de datos en la cuenta de la fundación. Solo guarda un hash de la organización: nada personal. Si la fundación lo revoca, deja de verificarse.</p>
        </div>
      )}
    </div>
  );
}
