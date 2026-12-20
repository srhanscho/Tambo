import { NextResponse, type NextRequest } from "next/server";
import { leer } from "@/lib/auth/token";
import { COOKIE_SESION, rolRequerido, type Sesion } from "@/lib/auth/roles";

// Las vistas de organización y de fundación solo abren con una sesión firmada por el servidor
// y con el rol correcto. Cambiar la URL o el navegador no basta.
export function proxy(req: NextRequest) {
  const necesita = rolRequerido(req.nextUrl.pathname);
  if (!necesita) return NextResponse.next();
  const s = leer<Sesion>(req.cookies.get(COOKIE_SESION)?.value);
  if (s?.r === necesita) return NextResponse.next();
  const entrar = new URL("/entrar", req.url);
  entrar.searchParams.set("next", req.nextUrl.pathname);
  entrar.searchParams.set("necesita", necesita);
  if (s) entrar.searchParams.set("rol", s.r);
  return NextResponse.redirect(entrar);
}

export const config = {
  matcher: ["/fundacion", "/fundacion/:path*", "/organizacion", "/organizacion/:path*"],
};
