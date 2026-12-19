"use client";
import { useDB } from "./store";
import { stored } from "./stored";

/** Organización con la que se entra a la vista de organización en el demo. */
export const orgStore = stored<string>("tambo-organizacion", "rio-vivo", (v): v is string => v.length > 0);

export function useOrg() {
  const d = useDB();
  const slug = orgStore.use();
  const org = d.orgs.find((o) => o.slug === slug) ?? d.orgs[0];
  return { org, orgs: d.orgs, projects: d.projects.filter((p) => p.orgSlug === org.slug) };
}
