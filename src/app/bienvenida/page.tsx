"use client";
import { Hero } from "@/components/Hero";
import { Mascota } from "@/components/Mascota";
import { BRAND } from "@/config/brand";
import { donationHit } from "@/lib/audio/drums";
import { RoleCards } from "@/components/RoleSwitch";
import { Sparkles } from "@/components/Sparkles";
import { IconoCaribe, Logo } from "@/components/Ilustracion";

/** 01 · Bienvenida: cada persona elige su vista. */
export default function Bienvenida() {
  return (
    <div className="vista-amplia">
      <div className="flex min-h-[calc(100vh-140px)] flex-col text-center lg:hidden">
        <div className="pt-2">
          <Logo width={168} height={44} className="mx-auto" priority />
        </div>
        <button className="relative mx-auto my-2 grid h-[212px] w-full place-items-center" onClick={() => donationHit(40)} aria-label="Tocar el tambor">
          <span className="absolute h-[168px] w-[168px] rounded-full bg-mango/20 shadow-[0_0_0_18px_#ffc93c1f]" />
          <Sparkles />
          <IconoCaribe nombre="grupo-de-millo" size={72} className="icono-flota absolute left-2 bottom-2 -rotate-6 sm:left-10" />
          <IconoCaribe nombre="flauta-de-millo" size={56} className="icono-flota absolute right-4 top-4 rotate-12 sm:right-12" />
          <Mascota pose="saluda" size={130} className="relative animate-[float_3s_ease-in-out_infinite]" />
        </button>
        <h1 className="h-screen-title">Conoce los proyectos de tu comunidad</h1>
        <p className="mt-2">{BRAND.slogan}.</p>
        <section className="mx-auto mt-auto w-full max-w-lg pt-6" aria-labelledby="elige-vista">
          <h2 id="elige-vista" className="mb-3 font-display text-lg font-bold">¿Cómo quieres entrar?</h2>
          <RoleCards />
        </section>
      </div>

      {/* Escritorio: logo, hero ancho y las tres vistas en fila */}
      <div className="hidden min-h-[calc(100vh-64px)] flex-col justify-center gap-8 lg:flex">
        <Logo width={168} height={44} priority />
        <Hero className="h-[min(48vh,440px)] min-h-[340px]" ilustracion="carnaval">
          <h1 className="font-display text-[44px] leading-[50px] font-bold tracking-[-1px] xl:text-[52px] xl:leading-[58px]">Conoce los proyectos de tu comunidad</h1>
          <p className="text-lg">{BRAND.slogan}.</p>
        </Hero>
        <section aria-labelledby="elige-vista-pc">
          <div className="mb-4 flex items-center gap-4">
            <button onClick={() => donationHit(40)} aria-label="Tocar el tambor">
              <Mascota pose="saluda" size={88} />
            </button>
            <h2 id="elige-vista-pc" className="font-display text-2xl font-bold">¿Cómo quieres entrar?</h2>
            <span className="ml-auto flex items-end gap-4">
              <IconoCaribe nombre="flauta-de-millo" size={64} className="icono-flota rotate-12" />
              <IconoCaribe nombre="grupo-de-millo" size={88} className="icono-flota" />
              <IconoCaribe nombre="tambor-llamador" size={64} className="icono-flota -rotate-6" />
            </span>
          </div>
          <RoleCards className="grid grid-cols-3 gap-5" />
        </section>
      </div>
    </div>
  );
}
