"use client";
import Link from "next/link";
import { Icon } from "./Icon";
import { chooseRole, ROLE_INFO, ROLES, type Role } from "@/lib/role";

/** Tarjetas para elegir la vista, en la bienvenida y en Perfil. */
export function RoleCards({ current, className = "space-y-3" }: { current?: Role; className?: string }) {
  return (
    <ul className={`text-left ${className}`}>
      {ROLES.map((r) => {
        const { label, desc, home, icon } = ROLE_INFO[r];
        const on = r === current;
        return (
          <li key={r}>
            <Link href={home} onClick={() => chooseRole(r)} aria-current={on ? "true" : undefined} className={`soft-card flex h-full items-center gap-3 border-2 p-4 ${on ? "border-mango" : "border-transparent"}`}>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${on ? "bg-mango" : "bg-caribe/30"}`}>
                <Icon name={icon} />
              </span>
              <span className="flex-1">
                <b>{label}</b>
                <small className="block text-sm">{desc}</small>
              </span>
              <Icon name={on ? "check" : "right"} size={18} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Selector compacto para las barras de navegación. */
export function RoleSwitch({ current, className = "" }: { current: Role; className?: string }) {
  return (
    <div role="group" aria-label="Cambiar de vista" className={`rounded-2xl bg-noche/5 p-1 text-sm ${className}`}>
      {ROLES.map((r) => (
        <Link key={r} href={ROLE_INFO[r].home} onClick={() => chooseRole(r)} aria-current={r === current ? "true" : undefined} className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 whitespace-nowrap ${r === current ? "bg-white font-bold shadow-sm" : "text-[#524e67]"}`}>
          <Icon name={ROLE_INFO[r].icon} size={16} />
          {ROLE_INFO[r].label}
        </Link>
      ))}
    </div>
  );
}
