import { describe, expect, it } from "vitest";
import { isRole, ROLE_INFO, ROLE_TABS, ROLES, roleOfPath } from "./role";

describe("vistas por rol", () => {
  it("reconoce la vista dueña de cada ruta", () => {
    expect(roleOfPath("/donante")).toBe("donante");
    expect(roleOfPath("/mi-ritmo")).toBe("donante");
    expect(roleOfPath("/organizacion/evidencias")).toBe("organizacion");
    expect(roleOfPath("/fundacion")).toBe("fundacion");
  });

  it("no cambia de vista en pantallas compartidas", () => {
    for (const p of ["/", "/proyecto/danza-ambiental", "/sello/rio-vivo", "/perfil", "/verificar", "/causas"]) expect(roleOfPath(p)).toBeNull();
  });

  it("abre cada vista en una pantalla propia con una sola pestaña activa", () => {
    for (const r of ROLES) {
      const { home } = ROLE_INFO[r];
      expect(roleOfPath(home)).toBe(r);
      for (const t of ROLE_TABS[r]) expect(ROLE_TABS[r].filter((x) => x.match(t.href))).toEqual([t]);
    }
  });

  it("no mezcla pestañas propias de otra vista", () => {
    for (const r of ROLES) for (const t of ROLE_TABS[r]) expect([r, null]).toContain(roleOfPath(t.href));
  });

  it("descarta valores guardados que no son una vista", () => {
    expect(isRole("donante")).toBe(true);
    expect(isRole("admin")).toBe(false);
  });
});
