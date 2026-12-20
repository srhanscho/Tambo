import { cookies } from "next/headers";
import { COOKIE_SESION } from "@/lib/auth/roles";

export async function POST() {
  (await cookies()).delete(COOKIE_SESION);
  return Response.json({ ok: true });
}
