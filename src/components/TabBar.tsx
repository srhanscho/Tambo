"use client";
import Image from "next/image";
import { useEffect } from "react";
import { BRAND } from "@/config/brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { RoleSwitch } from "./RoleSwitch";
import { ROLE_TABS, roleOfPath, roleStore } from "@/lib/role";

/** Barra de navegación de la vista activa. El panel de la fundación trae su propio menú. */
export function TabBar() {
  const path = usePathname();
  const saved = roleStore.use();
  const owner = roleOfPath(path);
  const role = owner ?? saved;
  // Quien entra por un enlace directo conserva esa vista en las pantallas compartidas.
  useEffect(() => {
    if (owner && owner !== roleStore.get()) roleStore.set(owner);
  }, [owner]);
  if (path === "/" || path === "/bienvenida" || path === "/fundacion") return null;
  return (
    <nav aria-label="Principal" className="glass fixed inset-x-0 bottom-0 z-30 mx-auto flex h-[84px] max-w-[480px] justify-around border-t border-[var(--color-separator)] px-3 pt-1.5 pb-[calc(18px+env(safe-area-inset-bottom))] lg:border-t-0 lg:border-r lg:inset-y-0 lg:right-auto lg:h-auto lg:w-56 lg:flex-col lg:justify-start lg:gap-3 lg:overflow-y-auto lg:px-5 lg:py-8">
      <Image src="/logo.svg" alt={BRAND.name} width={132} height={35} className="mx-auto mb-8 hidden lg:block" />
      {ROLE_TABS[role].map((t) => {
        const on = t.match(path);
        return (
          <Link key={t.href} href={t.href} className={`min-h-11 min-w-[72px] text-center text-[11px] leading-4 font-medium transition-colors lg:flex lg:items-center lg:gap-2 lg:rounded-[12px] lg:px-2 lg:py-2 lg:text-[15px] lg:focus-visible:outline-2 lg:focus-visible:outline-offset-2 lg:focus-visible:outline-noche ${on ? "text-fucsia lg:bg-[var(--color-fill)] lg:text-noche lg:font-semibold" : "text-[#6b6880] hover:text-noche"}`} aria-current={on ? "page" : undefined}>
            <span aria-hidden="true" className={`mx-auto mb-0.5 grid h-8 w-[52px] place-items-center transition-transform lg:m-0 lg:w-8 ${on ? "scale-110 lg:scale-100" : ""}`}>
              <Icon name={t.icon} size={24} />
            </span>
            {t.label}
          </Link>
        );
      })}
      <div className="mt-auto hidden pt-6 lg:block">
        <p className="mb-1 px-1 text-xs font-bold text-noche/60">Cambiar de vista</p>
        <RoleSwitch current={role} />
      </div>
    </nav>
  );
}
