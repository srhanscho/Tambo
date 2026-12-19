"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/config/brand";
import { WalletButton } from "./WalletButton";

const NAV = [
  { href: "/", label: "Proyectos" },
  { href: "/organizacion", label: "Organización" },
  { href: "/fundacion", label: "Fundación" },
  { href: "/mapa", label: "Mapa" },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b-2 border-noche bg-crema/95 backdrop-blur">
      <div className="pico-pattern h-1.5" />
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border-2 border-noche bg-mango text-xl">🥁</span>
          <span className="font-display text-2xl font-extrabold">{BRAND.name}</span>
        </Link>
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-3 py-1.5 text-sm font-bold ${path === n.href ? "bg-noche text-crema" : "hover:bg-noche/10"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto">
          <WalletButton />
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${path === n.href ? "bg-noche text-crema" : "bg-white"}`}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
