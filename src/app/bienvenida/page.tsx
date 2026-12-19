"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { BRAND } from "@/config/brand";
import { donationHit } from "@/lib/audio/drums";
import { Sparkles, WELCOME_KEY } from "@/components/Sparkles";

/** 01 · Bienvenida */
export default function Bienvenida() {
  const router = useRouter();
  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col text-center">
      <div className="pt-10">
        <Image src="/logo.svg" alt={BRAND.name} width={168} height={44} className="mx-auto" priority />
      </div>
      <button className="relative mx-auto my-8 grid h-[296px] w-full place-items-center" onClick={() => donationHit(40)} aria-label="Tocar el tambor">
        <span className="absolute h-[248px] w-[248px] rounded-full bg-mango/20 shadow-[0_0_0_26px_#ffc93c1f,0_0_0_52px_#ffc93c0d]" />
        <Sparkles />
        <Mascota pose="saluda" size={160} className="relative animate-[float_3s_ease-in-out_infinite]" />
      </button>
      <h1 className="h-screen-title">Conoce los proyectos de tu comunidad</h1>
      <p className="mt-4">{BRAND.slogan}.</p>
      <div className="mt-auto pt-10">
        <button
          className="btn-primary w-full border-0 shadow-none"
          onClick={() => {
            localStorage.setItem(WELCOME_KEY, "1");
            router.push("/");
          }}
        >
          Explorar causas <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}
