import { describe, expect, it } from "vitest";
import { repartir, tamTambor } from "./mapa";

const ubicar = (m: string): [number, number] => (m === "Soledad" ? [-74.77, 10.91] : [-74.8, 10.96]);

describe("repartir tambores en el mapa", () => {
  it("el primero de cada municipio queda en el punto exacto", () => {
    const [a, b] = repartir(["Soledad", "Barranquilla"], ubicar);
    expect(a).toEqual([10.91, -74.77]);
    expect(b).toEqual([10.96, -74.8]);
  });
  it("los que comparten municipio se separan y no se repiten", () => {
    const pos = repartir(["Soledad", "Soledad", "Soledad"], ubicar);
    const claves = new Set(pos.map(([la, lo]) => `${la.toFixed(4)},${lo.toFixed(4)}`));
    expect(claves.size).toBe(3);
    for (const [la, lo] of pos) {
      expect(Math.hypot(la - 10.91, lo + 74.77)).toBeLessThan(0.05);
    }
  });
  it("el tamaño va de 24 a 36 px", () => {
    expect(tamTambor(0, 10)).toBe(24);
    expect(tamTambor(10, 10)).toBe(36);
    expect(tamTambor(5, 0)).toBe(36);
    expect(tamTambor(-3, 10)).toBe(24);
  });
});
