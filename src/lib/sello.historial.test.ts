import { beforeEach, expect, it, vi } from "vitest";
import { nativeToScVal } from "@stellar/stellar-sdk";
import { historialSello } from "./sello";

const getEvents = vi.hoisted(() => vi.fn());

vi.mock("@stellar/stellar-sdk", async (original) => {
  const sdk = await original<typeof import("@stellar/stellar-sdk")>();
  class Server {
    getHealth = async () => ({ oldestLedger: 1_000 });
    getEvents = getEvents;
  }
  return { ...sdk, rpc: { ...sdk.rpc, Server } };
});

const cursor = (ledger: number) => `${BigInt(ledger) << BigInt(32)}-0`;
const evento = (accion: string, orgId: string, ledger: number) => ({
  topic: ["sello", accion, orgId].map((t) => nativeToScVal(t, { type: "symbol" })),
  ledger,
  txHash: `tx-${ledger}`,
});

beforeEach(() => {
  getEvents.mockReset();
  getEvents
    .mockResolvedValueOnce({ events: [], cursor: cursor(11_000), latestLedger: 21_000 })
    .mockResolvedValueOnce({
      events: [evento("emitido", "rio_vivo", 15_000), evento("emitido", "otra", 15_001)],
      cursor: cursor(20_999),
      latestLedger: 21_000,
    })
    .mockResolvedValueOnce({ events: [evento("revocado", "rio_vivo", 21_000)], cursor: cursor(21_000), latestLedger: 21_000 });
});

it("recorre todas las páginas de eventos hasta el último ledger", async () => {
  const eventos = await historialSello("rio_vivo");
  expect(getEvents).toHaveBeenCalledTimes(3);
  expect(getEvents.mock.calls[1][0].cursor).toBe(cursor(11_000));
  expect(eventos.map((e) => [e.accion, e.ledger])).toEqual([["emitido", 15_000], ["revocado", 21_000]]);
});

it("sin filtro devuelve los eventos de todas las organizaciones", async () => {
  expect(await historialSello()).toHaveLength(3);
});
