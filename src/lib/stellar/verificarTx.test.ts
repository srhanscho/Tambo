import { expect, it } from "vitest";
import { verificarTx } from "./verificarTx";

const HASH = "a".repeat(64);
const responde = (status: number, body: unknown = {}) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

it("confirma una transacción exitosa con su fecha, ledger y cuenta", async () => {
  const r = await verificarTx(HASH, responde(200, { successful: true, created_at: "2026-12-20T20:00:00Z", ledger: 42, source_account: "GABC" }));
  expect(r).toEqual({ estado: "confirmada", fecha: "2026-12-20T20:00:00Z", ledger: 42, cuenta: "GABC" });
});

it("marca como fallida una transacción que la red rechazó", async () => {
  const r = await verificarTx(HASH, responde(200, { successful: false, created_at: "x", ledger: 1, source_account: "G" }));
  expect(r.estado).toBe("fallida");
});

it("dice que no existe cuando Horizon responde 404", async () => {
  await expect(verificarTx(HASH, responde(404))).resolves.toEqual({ estado: "no-encontrada" });
});

it("no consulta la red con un hash mal formado", async () => {
  const nunca = (async () => {
    throw new Error("no debía consultar");
  }) as unknown as typeof fetch;
  await expect(verificarTx("demo-123", nunca)).resolves.toEqual({ estado: "no-encontrada" });
});

it("distingue la falta de conexión de una transacción inexistente", async () => {
  const caida = (async () => {
    throw new Error("offline");
  }) as unknown as typeof fetch;
  await expect(verificarTx(HASH, caida)).resolves.toEqual({ estado: "sin-conexion" });
});
