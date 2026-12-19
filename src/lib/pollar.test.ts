import { describe, expect, it } from "vitest";
import { isPublishableKey } from "./pollar";

describe("clave de Pollar", () => {
  it("solo acepta claves publicables de testnet", () => {
    expect(isPublishableKey("pub_testnet_abc123")).toBe(true);
    for (const k of ["", "pub_mainnet_abc123", "sec_testnet_abc123", "pat_abc123"]) expect(isPublishableKey(k)).toBe(false);
  });
});
