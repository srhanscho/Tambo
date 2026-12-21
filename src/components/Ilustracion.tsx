import Image from "next/image";
import { ILUS, ilusSrc, type Ilus } from "@/lib/ilustraciones";

/** Una ilustración de Tambó que llena su contenedor (el contenedor define el alto y el redondeo). */
export function Ilustracion({ nombre, className = "", decorativa = false, prioridad = false, sizes = "(min-width: 1024px) 50vw, 100vw" }: { nombre: Ilus; className?: string; decorativa?: boolean; prioridad?: boolean; sizes?: string }) {
  const { alt } = ILUS[nombre];
  return (
    <Image
      src={ilusSrc(nombre)}
      alt={decorativa ? "" : alt}
      fill
      sizes={sizes}
      priority={prioridad}
      className={`object-cover ${className}`}
    />
  );
}

/** El sello de Tambó (insignia con check) que acompaña al Sello Renova. */
export function SelloTambo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return <Image src={size > 64 ? "/ilus/sello-256.png" : "/ilus/sello-128.png"} width={size} height={size} alt="" className={className} />;
}

/** Los dos tambores ilustrados, para encabezados y estados vacíos. */
export function Tambor({ tipo, size = 120, className = "" }: { tipo: "anillos" | "alegre"; size?: number; className?: string }) {
  return <Image src={`/ilus/tambor-${tipo}.webp`} width={size} height={size} alt="" className={className} />;
}

export type IconoCaribe = "acordeon" | "donacion" | "futbol" | "libro" | "maracas" | "planta" | "sombrero-vueltiao" | "flauta-de-millo" | "grupo-de-millo" | "guache" | "maraca" | "tambor-alegre" | "tambor-llamador" | "tambora";

/** Iconos ilustrados del Caribe (256 px), para la entrada y los estados vacíos. */
export function IconoCaribe({ nombre, size = 72, className = "" }: { nombre: IconoCaribe; size?: number; className?: string }) {
  return <Image src={`/iconos/${nombre}.webp`} width={size} height={size} alt="" className={className} />;
}

/** Logo de Tambó: tinta noche en claro y tinta clara en oscuro, para que siempre se lea. */
export function Logo({ width, height, className = "", priority = false, alt = "Tambó" }: { width: number; height: number; className?: string; priority?: boolean; alt?: string }) {
  return (
    <span className={`block w-fit ${className}`}>
      <Image src="/logo.svg" alt={alt} width={width} height={height} priority={priority} className="solo-claro" />
      <Image src="/logo-noche.svg" alt={alt} width={width} height={height} priority={priority} className="solo-oscuro" />
    </span>
  );
}
