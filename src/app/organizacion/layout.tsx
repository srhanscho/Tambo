"use client";
import { useEffect } from "react";
import { Mascota } from "@/components/Mascota";
import { ModeBadge } from "@/components/ModeBadge";
import { IconoCaribe, Ilustracion } from "@/components/Ilustracion";
import { SesionBox } from "@/components/RoleSwitch";
import { useSesion } from "@/lib/auth/client";
import { orgStore, useOrg } from "@/lib/useOrg";

/** Encabezado común de la vista de organización. La organización la fija la sesión, no un selector. */
export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const sesion = useSesion();
  const { org } = useOrg();
  // El servidor dijo a qué organización pertenece esta wallet: esa es la única que se puede ver.
  useEffect(() => {
    if (sesion?.org && orgStore.get() !== sesion.org) orgStore.set(sesion.org);
  }, [sesion?.org]);
  return (
    <div className="space-y-6">
      <div className="relative -mx-6 -mt-6 h-28 overflow-hidden lg:mx-0 lg:mt-0 lg:h-36 lg:rounded-[22px]">
        <Ilustracion nombre={org.slug.includes("artesan") ? "artesanias" : org.slug.includes("manglar") ? "manglares" : "biblioteca"} prioridad />
      </div>
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-[13px] font-semibold tracking-wide text-[var(--color-label2)] uppercase">Tu organización</p>
          <h1 className="font-display text-[28px] leading-8 font-bold tracking-[-0.02em]">{org.name}</h1>
          <ModeBadge />
        </div>
        <span className="flex shrink-0 items-end"><IconoCaribe nombre="tambor-llamador" size={48} className="icono-flota hidden -rotate-6 sm:block" /><Mascota pose={org.sello ? "corre" : "lee"} size={96} alt="" /></span>
      </header>
      <SesionBox className="lg:hidden" />
      {children}
    </div>
  );
}
