"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Icon, type IconName } from "@/components/Icon";
import { ModeBadge } from "@/components/ModeBadge";
import { Mascota } from "@/components/Mascota";
import { db } from "@/lib/store";
import { connectWallet, disconnectWallet, usePollarLogin, useWallet } from "@/lib/stellar/wallet";
import { shortHash } from "@/lib/format";
import { RoleCards, SesionBox } from "@/components/RoleSwitch";
import { useSesion } from "@/lib/auth/client";
import { roleStore, WELCOME_KEY } from "@/lib/role";
import { orgStore } from "@/lib/useOrg";
import { SelectorTema } from "@/components/SelectorTema";

const LINKS: { href: string; icon: IconName; title: string; desc: string }[] = [
  { href: "/verificar", icon: "seal", title: "Verificar un Sello", desc: "Consulta en Stellar si una organización está certificada" },
  { href: "/mapa", icon: "pin", title: "Mapa del Atlántico", desc: "Las organizaciones sonando en su municipio" },
];

/** Perfil: wallet, cambio de vista y opciones del demo. */
export default function Perfil() {
  const router = useRouter();
  const sesion = useSesion();
  const guardado = roleStore.use();
  const role = sesion?.role ?? guardado;
  const address = useWallet();
  const pollarLogin = usePollarLogin();
  const [err, setErr] = useState("");
  const [reset, setReset] = useState(0);
  return (
    <div className="space-y-5">
      <h1 className="h-screen-title">Perfil</h1>
      <div className="flex flex-col items-center gap-1 pt-1 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-mango to-coral shadow-[0_8px_24px_#ff5a5f40]">
          <Mascota pose="abraza" size={84} />
        </span>
        <p className="font-display text-[22px] font-bold">{address ? "Tu cuenta en Stellar" : "Hola, aquí Tambó"}</p>
        <p className="text-[15px] text-[var(--color-label2)]">{address ? shortHash(address, 6) : "Entra con tu correo o con Google para aportar de verdad"}</p>
      </div>
      <ModeBadge />
      {!address && pollarLogin && (
        <div className="soft-card space-y-3 p-4">
          <p className="text-sm">Entra con tu correo o con Google y te creamos una cuenta en Stellar Testnet. No necesitas instalar nada ni saber de cripto.</p>
          <button className="btn-primary w-full" onClick={pollarLogin}>Entrar con correo o Google</button>
        </div>
      )}
      {address ? (
        <div className="soft-card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-mango">
            <Icon name="wallet" />
          </span>
          <div className="flex-1">
            <b>Tu cuenta en Stellar</b>
            <p className="text-sm">{shortHash(address, 6)}</p>
          </div>
          <button className="text-sm font-bold underline" onClick={disconnectWallet}>Salir</button>
        </div>
      ) : (
        // Para quien ya usa cripto: su propia wallet de navegador, escondida para no confundir a los demás.
        <details className="soft-card p-4" open={!pollarLogin}>
          <summary className="cursor-pointer text-sm font-bold">Opción avanzada: usar mi propia wallet</summary>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-mango">
              <Icon name="wallet" />
            </span>
            <div className="flex-1">
              <b>Wallet de navegador</b>
              <p className="text-sm">Varial (antes Freighter) en Testnet</p>
              {err && <p className="text-sm text-coral">{err}</p>}
            </div>
            <button className="text-sm font-bold underline" onClick={() => connectWallet().then(() => setErr("")).catch((e: Error) => setErr(e.message))}>
              Conectar
            </button>
          </div>
        </details>
      )}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Apariencia</h2>
        <SelectorTema />
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Tu acceso</h2>
        <SesionBox />
        <RoleCards current={role} />
      </section>
      <section className="space-y-2">
        <h2 className="px-4 text-[13px] font-semibold tracking-wide text-[var(--color-label2)] uppercase">Explorar</h2>
        {/* lista agrupada al estilo de Ajustes de iOS */}
        <ul className="soft-card divide-y divide-[var(--color-separator)]">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors active:bg-noche/5">
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-[8px] bg-caribe text-white">
                  <Icon name={l.icon} size={18} />
                </span>
                <span className="flex-1">
                  <span className="block text-[17px] leading-5">{l.title}</span>
                  <small className="block text-[13px] leading-4 text-[var(--color-label2)]">{l.desc}</small>
                </span>
                <Icon name="right" size={16} className="text-noche/30" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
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
