import { describe, expect, it } from "vitest";
import { hashDesdeTexto } from "./recibo";

const H = "7b3e91c0d4a2f8e6b1c9d5a3e7f0b2c4d6e8a1f3b5c7d9e0a2b4c6d8e1f3a5b7";

describe("hashDesdeTexto", () => {
  it("acepta el hash solo, con espacios alrededor", () => {
    expect(hashDesdeTexto(`  ${H}\n`)).toBe(H);
  });
  it("lo saca del enlace del recibo y del verificador", () => {
    expect(hashDesdeTexto(`https://tambo-sand.vercel.app/recibo/${H}`)).toBe(H);
    expect(hashDesdeTexto(`https://tambo-sand.vercel.app/verificar/recibo/${H}`)).toBe(H);
  });
  it("lo saca del enlace de stellar.expert y lo pasa a minúsculas", () => {
    expect(hashDesdeTexto(`https://stellar.expert/explorer/testnet/tx/${H.toUpperCase()}`)).toBe(H);
  });
  it("rechaza textos sin un hash completo", () => {
    expect(hashDesdeTexto("")).toBeNull();
    expect(hashDesdeTexto("abc123")).toBeNull();
    expect(hashDesdeTexto(H.slice(0, 63))).toBeNull();
  });
});
