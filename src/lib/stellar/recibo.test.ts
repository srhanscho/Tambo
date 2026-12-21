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
  it("suma la ñapa al total cuando no hay pesos guardados", () => {
    const m = montosRecibo({ amountUsd: 10, napaUsd: 1 }, 4000);
    expect(m).toEqual({ tasa: 4000, aporteCop: 40000, napaCop: 4000, totalCop: 44000, totalUsd: 11 });
  });
  it("la tasa guardada en el aporte manda sobre la de respaldo", () => {
    expect(montosRecibo({ amountUsd: 2, napaUsd: 0, copPerUsd: 3500 }, 4000).totalCop).toBe(7000);
  });
  it("redondea los dólares a centavos sin arrastrar decimales de coma flotante", () => {
    expect(montosRecibo({ amountUsd: 0.1, napaUsd: 0.2 }, 4000).totalUsd).toBe(0.3);
  });
  it("un aporte de cero pesos guardado no se recalcula con la tasa", () => {
    expect(montosRecibo({ amountUsd: 5, napaUsd: 1, amountCop: 20000, napaCop: 0 }, 4000).totalCop).toBe(20000);
  });
  it("valida el formato del hash y marca los aportes de prueba", async () => {
    expect(esHashTx("a".repeat(64))).toBe(true);
    expect(esHashTx("xyz")).toBe(false);
    expect(await verificarRecibo("a".repeat(64), true)).toEqual({ estado: "prueba" });
    expect(await verificarRecibo("nope")).toEqual({ estado: "no-encontrado" });
  });
});
