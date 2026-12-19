"use client";
import { Mascota } from "@/components/Mascota";
import { ModeBadge } from "@/components/ModeBadge";
import { orgStore, useOrg } from "@/lib/useOrg";

/** Encabezado común de la vista de organización. */
export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const { org, orgs } = useOrg();
  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <label className="block">
            <span className="text-sm font-bold text-noche/60">Vista de organización</span>
            <select className="input mt-1 font-display font-bold" value={org.slug} onChange={(e) => orgStore.set(e.target.value)}>
              {orgs.map((o) => (
                <option key={o.slug} value={o.slug}>{o.name}</option>
              ))}
            </select>
          </label>
          <ModeBadge />
        </div>
        <Mascota pose={org.sello ? "corre" : "lee"} size={96} alt="" />
      </header>
      {children}
    </div>
  );
}
