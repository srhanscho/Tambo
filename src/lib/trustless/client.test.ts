import { afterEach, expect, it, vi } from "vitest";
import { tw } from "./client";

const responde = (status: number, body: unknown) => vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status })));

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["platformAddress", "La cuenta de la fundación"],
  ["serviceProvider", "La cuenta de la organización"],
  ["otroRol", "Una de las cuentas"],
])("explica en español que a %s le falta USDC", async (rol, quien) => {
  responde(400, { message: `The wallet for role '${rol}' does not have the required asset to complete this operation.` });
  await expect(tw.send("xdr")).rejects.toThrow(`${quien} todavía no acepta USDC de prueba`);
});

it("explica que falta saldo para aportar", async () => {
  responde(400, { message: "The signer has insufficient funds to fund the escrow." });
  await expect(tw.send("xdr")).rejects.toThrow("no tiene suficiente USDC de prueba");
});

it("conserva los demás mensajes de Trustless Work", async () => {
  responde(400, { message: "Only the release signer can release the escrow funds" });
  await expect(tw.send("xdr")).rejects.toThrow("Only the release signer");
});
