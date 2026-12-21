"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { SelloTambo } from "@/components/Ilustracion";
import { entrarConWallet, salir, useSesion } from "@/lib/auth/client";
import { ROLE_INFO, isRole, roleStore } from "@/lib/role";
import { connectWallet, usePollarLogin, useWallet } from "@/lib/stellar/wallet";
import { shortHash } from "@/lib/format";
import { IconoCaribe } from "@/components/Ilustracion";

const QUIEN: Record<string, string> = {
  fundacion: "la cuenta administradora del contrato del Sello Renova",
  organizacion: "una wallet registrada por una organización habilitada",
};

/** Ingreso real: la wallet firma un desafío y el servidor decide a qué vistas puede entrar. */
export default function Entrar() {
  const router = useRouter();
  const params = useSearchParams();
  const necesita = params.get("necesita");
  const next = params.get("next");
  const address = useWallet();
  const pollarLogin = usePollarLogin();
  const sesion = useSesion();
  const [paso, setPaso] = useState<"" | "firmando">("");
  const [err, setErr] = useState("");

  async function verificar() {
    setErr("");
    setPaso("firmando");
    try {
      const s = await entrarConWallet();
      if (s.role) roleStore.set(s.role);
      if (necesita && s.role !== necesita) {
        setErr(`Tu wallet entró como ${ROLE_INFO[s.role ?? "donante"].label.toLowerCase()}. Para esta vista se necesita ${QUIEN[necesita] ?? "otro rol"}.`);
        return;
      }
      router.replace(next && necesita === s.role ? next : ROLE_INFO[s.role ?? "donante"].home);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setPaso("");
    }
  }

  const rolNecesario = necesita && isRole(necesita) ? ROLE_INFO[necesita] : null;

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="relative flex items-end gap-1">
          <IconoCaribe nombre="maracas" size={64} className="icono-flota mb-6 -rotate-12" />
          <div className="relative">
            <Mascota pose="abraza" size={120} />
            <SelloTambo size={48} className="absolute -right-3 bottom-0" />
          </div>
          <IconoCaribe nombre="sombrero-vueltiao" size={64} className="icono-flota mb-6 rotate-12" />
        </div>
        <h1 className="title">Entrar a Tambó</h1>
        <p className="text-[15px] text-[var(--color-label2)]">
          {rolNecesario ? `La vista de ${rolNecesario.label.toLowerCase()} es privada. ` : ""}
          Tu wallet de Stellar es tu llave: firmas un mensaje y nosotros comprobamos quién eres. No se envía a la red ni cuesta nada.
        </p>
      </div>

      {sesion?.address && !err && (
        <div className="card space-y-3">
          <p className="text-[15px]">
            Ya entraste como <b>{ROLE_INFO[sesion.role ?? "donante"].label}</b> con {shortHash(sesion.address, 5)}.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link className="btn-primary" href={ROLE_INFO[sesion.role ?? "donante"].home}>Ir a mi vista</Link>
            <button className="btn-ghost" onClick={() => salir()}>Salir</button>
          </div>
        </div>
      )}

      <ol className="soft-card divide-y divide-[var(--color-separator)]">
        <li className="flex items-center gap-3 p-4">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${address ? "bg-caribe text-white" : "bg-mango"}`}>{address ? <Icon name="check" size={18} /> : 1}</span>
          <div className="flex-1">
            <p className="font-semibold">Conecta tu wallet</p>
            <p className="text-[13px] text-[var(--color-label2)]">{address ? shortHash(address, 6) : "Con tu correo o Google (Pollar), o con Varial."}</p>
          </div>
        </li>
        {!address && (
          <li className="grid gap-2 p-4">
            {pollarLogin && (
              <button className="btn-primary" onClick={pollarLogin}>Entrar con correo o Google</button>
            )}
            <button className="btn-ghost" onClick={() => connectWallet().catch((e: Error) => setErr(e.message))}>Usar Varial (extensión)</button>
          </li>
        )}
        <li className="flex items-center gap-3 p-4">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${address ? "bg-mango" : "bg-[var(--color-fill)] text-noche/50"}`}>2</span>
          <div className="flex-1">
            <p className="font-semibold">Firma para demostrar que es tuya</p>
            <p className="text-[13px] text-[var(--color-label2)]">El servidor revisa la firma y te da acceso según tu rol.</p>
          </div>
        </li>
        {address && (
          <li className="p-4">
            <button className="btn-dark w-full" disabled={paso === "firmando"} onClick={verificar}>
              {paso === "firmando" ? "Esperando la firma…" : "Firmar y entrar"}
            </button>
          </li>
        )}
      </ol>

      {err && (
        <p role="alert" className="rounded-[14px] bg-coral/10 p-4 text-[15px] text-noche">
          {err}
        </p>
      )}

      <div className="flex items-center justify-center gap-6 pt-2" aria-hidden="true">
        <IconoCaribe nombre="acordeon" size={52} className="icono-flota" />
        <IconoCaribe nombre="donacion" size={52} className="icono-flota" />
        <IconoCaribe nombre="planta" size={52} className="icono-flota" />
      </div>
      <p className="text-center text-[15px]">
        ¿Solo quieres donar? <Link href="/donante" className="font-semibold text-fucsia">Explora las causas sin entrar</Link>
      </p>
    </div>
  );
}
