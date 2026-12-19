import Image from "next/image";

export type Pose =
  | "original"
  | "saluda"
  | "abraza"
  | "celebra"
  | "baila"
  | "lee"
  | "investiga"
  | "ahorra"
  | "riega"
  | "corre"
  | "duerme";

/** Una mascota por pantalla. Decorativa: alt vacío salvo que se indique. */
export function Mascota({ pose, size = 144, alt = "", className = "" }: { pose: Pose; size?: number; alt?: string; className?: string }) {
  return <Image src={`/mascota/${pose}.png`} width={size} height={size} alt={alt} className={className} priority={size >= 128} />;
}
