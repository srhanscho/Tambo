import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { ICONOS_CARIBE } from "./iconos";

const PUBLIC = join(process.cwd(), "public");

describe("iconos del Caribe", () => {
  it("la lista y los archivos de public/iconos coinciden", () => {
    const archivos = readdirSync(join(PUBLIC, "iconos")).sort();
    expect(archivos).toEqual(ICONOS_CARIBE.map((n) => `${n}.webp`).sort());
  });
  it("los accesos directos de la app usan iconos que existen", () => {
    const rutas = (manifest().shortcuts ?? []).flatMap((s) => s.icons ?? []).map((i) => i.src);
    expect(rutas.length).toBeGreaterThan(0);
    for (const src of rutas) expect(existsSync(join(PUBLIC, src)), src).toBe(true);
  });
});
