"use client";
import Image from "next/image";
import { Mascota } from "@/components/Mascota";
import { BRAND } from "@/config/brand";
import { donationHit } from "@/lib/audio/drums";
import { RoleCards } from "@/components/RoleSwitch";
import { Sparkles } from "@/components/Sparkles";

/** 01 · Bienvenida: cada persona elige su vista. */
export default function Bienvenida() {
  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col text-center">
      <div className="pt-2">
        <Image src="/logo.svg" alt={BRAND.name} width={168} height={44} className="mx-auto" priority />
      </div>
      <button className="relative mx-auto my-2 grid h-[212px] w-full place-items-center" onClick={() => donationHit(40)} aria-label="Tocar el tambor">
        <span className="absolute h-[168px] w-[168px] rounded-full bg-mango/20 shadow-[0_0_0_18px_#ffc93c1f]" />
        <Sparkles />
        <Mascota pose="saluda" size={130} className="relative animate-[float_3s_ease-in-out_infinite]" />
      </button>
      <h1 className="h-screen-title">Conoce los proyectos de tu comunidad</h1>
      <p className="mt-2">{BRAND.slogan}.</p>
      <section className="mx-auto mt-auto w-full max-w-lg pt-6" aria-labelledby="elige-vista">
        <h2 id="elige-vista" className="mb-3 font-display text-lg font-bold">¿Cómo quieres entrar?</h2>
        <RoleCards />
      </section>
    </div>
  );
}
