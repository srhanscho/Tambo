import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Fichas firmadas por el servidor (HMAC-SHA256). Nadie puede inventarse una sesión ni cambiarle el rol
// sin la clave del servidor. No guardan datos personales: solo la dirección pública y el rol.

function secreto(): string {
  const propio = process.env.TAMBO_SESSION_SECRET;
  if (propio && propio.length >= 32) return propio;
  // Respaldo: se deriva de la clave privada de Trustless Work, que solo vive en el servidor.
  const tw = process.env.TRUSTLESS_WORK_API_KEY;
  if (tw) return createHash("sha256").update(`tambo-sesion|${tw}`).digest("hex");
  if (process.env.NODE_ENV !== "production") return "tambo-solo-para-desarrollo-local-0000000000";
  throw new Error("Falta TAMBO_SESSION_SECRET en el servidor.");
}

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function firmar<T extends object>(datos: T, segundos: number): string {
  const cuerpo = b64(JSON.stringify({ ...datos, exp: Math.floor(Date.now() / 1000) + segundos }));
  const firma = b64(createHmac("sha256", secreto()).update(cuerpo).digest());
  return `${cuerpo}.${firma}`;
}

export function leer<T extends object>(ficha: string | undefined | null): (T & { exp: number }) | null {
  if (!ficha) return null;
  const [cuerpo, firma] = ficha.split(".");
  if (!cuerpo || !firma) return null;
  let esperada: Buffer;
  try {
    esperada = createHmac("sha256", secreto()).update(cuerpo).digest();
  } catch {
    return null; // sin clave en el servidor no hay sesiones válidas
  }
  const recibida = Buffer.from(firma, "base64url");
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return null;
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, "base64url").toString()) as T & { exp: number };
    return datos.exp > Date.now() / 1000 ? datos : null;
  } catch {
    return null;
  }
}
