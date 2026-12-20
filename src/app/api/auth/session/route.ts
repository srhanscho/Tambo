import { cookies } from "next/headers";
import { leer } from "@/lib/auth/token";
import { COOKIE_SESION, type Sesion } from "@/lib/auth/roles";

export async function GET() {
  const s = leer<Sesion>((await cookies()).get(COOKIE_SESION)?.value);
  return Response.json(s ? { address: s.a, role: s.r, org: s.o ?? null } : { address: null, role: null, org: null });
}
