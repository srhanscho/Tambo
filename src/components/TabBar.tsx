"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const TABS: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/", label: "Inicio", icon: "home", match: (p) => p === "/" || p === "/novedades" },
  { href: "/causas", label: "Causas", icon: "compass", match: (p) => p.startsWith("/causas") || p.startsWith("/proyecto") || p === "/mapa" },
  { href: "/mi-ritmo", label: "Mi ritmo", icon: "beat", match: (p) => p.startsWith("/mi-ritmo") || p.startsWith("/ritmo") },
  { href: "/perfil", label: "Perfil", icon: "user", match: (p) => ["/perfil", "/organizacion", "/fundacion", "/sello"].some((x) => p.startsWith(x)) },
];

/** Barra de pestañas inferior estilo iOS (92 px con el área segura). */
export function TabBar() {
  const path = usePathname();
  if (path === "/bienvenida") return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto flex h-[84px] max-w-[480px] justify-around bg-white px-3 pt-1.5 pb-[calc(18px+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_#18133708]">
      {TABS.map((t) => {
        const on = t.match(path);
        return (
          <Link key={t.href} href={t.href} className={`min-w-[72px] text-center text-sm leading-5 ${on ? "font-bold text-noche" : "text-[#524e67]"}`} aria-current={on ? "page" : undefined}>
            <span className={`mx-auto mb-0.5 grid h-8 w-[52px] place-items-center rounded-3xl ${on ? "bg-mango" : ""}`}>
              <Icon name={t.icon} size={23} />
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
