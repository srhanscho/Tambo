"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Icon, type IconName } from "@/components/Icon";
import { ModeBadge } from "@/components/ModeBadge";
import { db } from "@/lib/store";
import { connectWallet, disconnectWallet, usePollarLogin, useWallet } from "@/lib/stellar/wallet";
import { shortHash } from "@/lib/format";
import { RoleCards } from "@/components/RoleSwitch";
import { roleStore, WELCOME_KEY } from "@/lib/role";
import { orgStore } from "@/lib/useOrg";

const LINKS: { href: string; icon: IconName; title: string; desc: string }[] = [
  { href: "/verificar", icon: "seal", title: "Verificar un Sello", desc: "Consulta en Stellar si una organización está certificada" },
  { href: "/mapa", icon: "pin", title: "Mapa del Atlántico", desc: "Las organizaciones sonando en su municipio" },
];

/** Perfil: wallet, cambio de vista y opciones del demo. */
export default function Perfil() {
  const router = useRouter();
  const role = roleStore.use();
  const address = useWallet();
  const pollarLogin = usePollarLogin();
  const [err, setErr] = useState("");
  const [reset, setReset] = useState(0);
  return (
    <div className="space-y-5">
      <h1 className="h-screen-title">Perfil</h1>
      <ModeBadge />
      <div className="soft-card flex items-center gap-3 p-4">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-mango">
          <Icon name="wallet" />
        </span>
        <div className="flex-1">
          <b>Wallet Stellar</b>
          <p className="text-sm">{address ? shortHash(address, 6) : "Varial (antes Freighter) en Testnet"}</p>
          {err && <p className="text-sm text-coral">{err}</p>}
        </div>
        {address ? (
          <button className="text-sm font-bold underline" onClick={disconnectWallet}>Salir</button>
        ) : (
          <button className="text-sm font-bold underline" onClick={() => connectWallet().then(() => setErr("")).catch((e: Error) => setErr(e.message))}>
            Conectar
          </button>
        )}
      </div>
      {!address && pollarLogin && (
        <div className="soft-card space-y-3 p-4">
          <p className="text-sm">¿No tienes wallet? Entra con tu correo o con Google y Pollar te crea una en Stellar Testnet.</p>
          <button className="btn-primary w-full" onClick={pollarLogin}>Entrar con correo o Google</button>
        </div>
      )}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Cambiar de vista</h2>
        <RoleCards current={role} />
      </section>
      <h2 className="font-display text-xl font-bold">Explorar</h2>
      <ul className="space-y-3">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="soft-card flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-caribe/30">
                <Icon name={l.icon} />
              </span>
              <span className="flex-1">
                <b>{l.title}</b>
                <small className="block text-sm">{l.desc}</small>
              </span>
              <Icon name="right" size={18} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-2 pt-4 text-center text-sm text-noche/60">
        <Image src="/logo.svg" alt={BRAND.name} width={96} height={25} className="mx-auto opacity-70" />
        <p>{BRAND.slogan} · Stellar Testnet</p>
        <button
          className="underline"
          onClick={() => {
            // Un segundo toque en 3 s confirma: así no usamos diálogos del navegador.
            if (Date.now() - reset < 3000) {
              db.resetDemo();
              localStorage.removeItem(WELCOME_KEY);
              roleStore.clear();
              orgStore.clear();
              router.push("/bienvenida");
            } else setReset(Date.now());
          }}
        >
          {reset ? "Toca otra vez para reiniciar" : "Reiniciar datos de ejemplo"}
        </button>
      </div>
    </div>
  );
}
