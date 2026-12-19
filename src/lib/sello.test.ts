import { expect, it } from "vitest";
import { consultarSello, historialSello, verificarSello } from "./sello";

it("confirma en la cadena el sello emitido para demo1", async () => {
  await expect(verificarSello("demo1")).resolves.toBe(true);
});

it("devuelve false para una organización que nunca recibió el sello", async () => {
  await expect(verificarSello("org_sin_sello")).resolves.toBe(false);
});

it("rechaza un org_id con caracteres fuera del formato Symbol", async () => {
  await expect(verificarSello("¡org!")).rejects.toThrow("org_id inválido");
});

it("devuelve el contract id usado para la consulta", async () => {
  const res = await consultarSello("demo1");
  expect(res.contractId).toMatch(/^C[A-Z2-7]{55}$/);
  expect(res.vigente).toBe(true);
});

it("encuentra el evento de emisión de demo1 en el historial", async () => {
  const eventos = await historialSello("demo1");
  expect(eventos.some((e) => e.accion === "emitido")).toBe(true);
  expect(eventos.every((e) => e.orgId === "demo1")).toBe(true);
});
