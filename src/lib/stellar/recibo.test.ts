import { describe, expect, it } from "vitest";
import { esHashTx, montosRecibo, verificarRecibo } from "./recibo";

describe("recibo", () => {
  it("usa los pesos que eligió la persona para que el total cuadre", () => {
    const m = montosRecibo({ amountUsd: 14.41, napaUsd: 1.44, amountCop: 50000, napaCop: 5000, copPerUsd: 3470 }, 4000);
    expect(m.totalCop).toBe(55000);
    expect(m.tasa).toBe(3470);
    expect(m.totalUsd).toBe(15.85);
  });
  it("sin pesos guardados convierte con la tasa de respaldo", () => {
    expect(montosRecibo({ amountUsd: 125, napaUsd: 0 }, 3470).totalCop).toBe(433750);
  });
  it("valida el formato del hash y marca los aportes de prueba", async () => {
    expect(esHashTx("a".repeat(64))).toBe(true);
    expect(esHashTx("xyz")).toBe(false);
    expect(await verificarRecibo("a".repeat(64), true)).toEqual({ estado: "prueba" });
    expect(await verificarRecibo("nope")).toEqual({ estado: "no-encontrado" });
  });
});
