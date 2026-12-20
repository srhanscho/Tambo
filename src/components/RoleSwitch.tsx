"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { chooseRole, ROLE_INFO, ROLES, type Role } from "@/lib/role";
import { salir, useSesion } from "@/lib/auth/client";
import { shortHash } from "@/lib/format";

/** Las tres puertas de Tambó. Donar es libre; organización y fundación piden entrar con una wallet autorizada. */
export function RoleCards({ current, className = "space-y-3" }: { current?: Role; className?: string }) {
  const sesion = useSesion();
  return (
    <ul className={`text-left ${className}`}>
      {ROLES.map((r) => {
        const { label, desc, home, icon } = ROLE_INFO[r];
        const on = r === current;
        const libre = r === "donante" || sesion?.role === r;
        const href = libre ? home : `/entrar?next=${encodeURIComponent(home)}&necesita=${r}`;
        return (
          <li key={r}>
            <Link href={href} onClick={() => r === "donante" && chooseRole(r)} aria-current={on ? "true" : undefined} className={`soft-card flex h-full items-center gap-3 border-2 p-4 ${on ? "border-mango" : "border-transparent"}`}>
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${on ? "bg-mango" : "bg-caribe/30"}`}>
                <Icon name={icon} />
              </span>
              <span className="flex-1">
                <b>{label}</b>
                <small className="block text-sm">{desc}</small>
                {!libre && <small className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-noche/60"><Icon name="lock" size={13} /> Requiere wallet autorizada</small>}
              </span>
              <Icon name={on ? "check" : libre ? "right" : "lock"} size={18} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Quién está dentro (validado por el servidor) y cómo salir. Reemplaza al selector libre de vistas. */
export function SesionBox({ className = "" }: { className?: string }) {
  const router = useRouter();
  const sesion = useSesion();
  if (!sesion) return null;
  if (!sesion.address)
    return (
      <Link href="/entrar" className={`flex items-center gap-2 rounded-[12px] bg-[var(--color-fill)] px-3 py-2 text-sm font-semibold ${className}`}>
        <Icon name="wallet" size={16} /> Entrar con wallet
      </Link>
    );
  const rol = ROLE_INFO[sesion.role ?? "donante"];
  return (
    <div className={`space-y-1 rounded-[12px] bg-[var(--color-fill)] p-3 text-sm ${className}`}>
      <p className="flex items-center gap-2 font-semibold"><Icon name={rol.icon} size={16} /> {rol.label}</p>
      <p className="font-mono text-xs text-noche/60">{shortHash(sesion.address, 5)}</p>
      <button className="cursor-pointer text-[13px] font-semibold text-coral" onClick={() => salir().then(() => router.replace("/donante"))}>Salir</button>
    </div>
  );
}
