import { BRAND } from "@/config/brand";
import type { IconName } from "@/components/Icon";
import { stored } from "./stored";

// Tambó tiene tres vistas. Cada una abre en su propia pantalla y tiene su propia navegación.
// En el demo la persona elige la vista: no es un control de acceso.
export const ROLES = ["donante", "organizacion", "fundacion"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_INFO: Record<Role, { label: string; desc: string; home: string; icon: IconName }> = {
  donante: { label: "Donante", desc: "Descubre causas, aporta y escucha tu ritmo", home: "/donante", icon: "heart" },
  organizacion: { label: "Organización", desc: `Fórmate en ${BRAND.program}, crea tu campaña y sube evidencias`, home: "/organizacion", icon: "leaf" },
  fundacion: { label: "Fundación", desc: "Aprueba campañas, revisa evidencias y libera fondos", home: "/fundacion", icon: "seal" },
};

export type Tab = { href: string; label: string; icon: IconName; match: (p: string) => boolean };

const under = (...bases: string[]) => (p: string) => bases.some((b) => p === b || p.startsWith(`${b}/`));
const PERFIL: Tab = { href: "/perfil", label: "Perfil", icon: "user", match: under("/perfil") };

export const ROLE_TABS: Record<Role, Tab[]> = {
  donante: [
    { href: "/donante", label: "Inicio", icon: "home", match: under("/donante", "/novedades") },
    { href: "/causas", label: "Causas", icon: "compass", match: under("/causas", "/proyecto", "/mapa", "/impacto", "/sello") },
    { href: "/mi-ritmo", label: "Mi ritmo", icon: "beat", match: under("/mi-ritmo", "/ritmo", "/recibo") },
    PERFIL,
  ],
  organizacion: [
    { href: "/organizacion", label: "Formación", icon: "leaf", match: (p) => p === "/organizacion" },
    { href: "/organizacion/campana", label: "Campaña", icon: "music", match: under("/organizacion/campana") },
    { href: "/organizacion/evidencias", label: "Evidencias", icon: "file", match: under("/organizacion/evidencias") },
    PERFIL,
  ],
  fundacion: [
    { href: "/fundacion", label: "Panel", icon: "home", match: under("/fundacion") },
    { href: "/causas", label: "Causas", icon: "compass", match: under("/causas", "/proyecto", "/mapa", "/impacto") },
    { href: "/verificar", label: "Verificar", icon: "seal", match: under("/verificar", "/sello") },
    PERFIL,
  ],
};

/** Vista dueña de una ruta. Las pantallas compartidas (una causa, un sello) devuelven null. */
export function roleOfPath(path: string): Role | null {
  if (under("/donante", "/mi-ritmo")(path)) return "donante";
  if (under("/organizacion")(path)) return "organizacion";
  if (under("/fundacion")(path)) return "fundacion";
  return null;
}

export const isRole = (v: string): v is Role => (ROLES as readonly string[]).includes(v);
export const roleStore = stored<Role>("tambo-vista", "donante", isRole);

export const WELCOME_KEY = "tambo-bienvenida-vista";

export function chooseRole(role: Role) {
  localStorage.setItem(WELCOME_KEY, "1");
  roleStore.set(role);
}
