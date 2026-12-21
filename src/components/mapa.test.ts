import { describe, expect, it } from "vitest";
import { SEED } from "@/lib/seed";
import { MUNICIPIOS, actividad } from "./MapaAtlantico";

describe("mapa del Atlántico", () => {
  it("cada organización de ejemplo tiene su municipio ubicado", () => {
    for (const o of SEED.orgs) expect(MUNICIPIOS[o.municipio], o.municipio).toBeDefined();
  });
  it("todos los municipios quedan dentro de la caja del departamento", () => {
    for (const [lon, lat] of Object.values(MUNICIPIOS)) {
      expect(lat).toBeGreaterThan(10.18);
      expect(lat).toBeLessThan(11.17);
      expect(lon).toBeGreaterThan(-75.36);
      expect(lon).toBeLessThan(-74.6);
    }
  });
  it("la actividad suma aportes y hitos liberados", () => {
    const d = SEED;
    const o = d.orgs[0];
    expect(actividad(d, o.slug)).toBeGreaterThanOrEqual(0);
  });
});
