import { expect, it } from "vitest";
import { copToUsd, explorerAccount, explorerContract, explorerTx, shortHash, slugify, usdToCop } from "./format";

it("convierte dólares a pesos y redondea al peso más cercano", () => {
  expect(usdToCop(1.25)).toBe(5000);
  expect(usdToCop(1.0002)).toBe(4001);
});

it("convierte pesos a dólares y redondea al centavo más cercano", () => {
  expect(copToUsd(5000)).toBe(1.25);
  expect(copToUsd(5030)).toBe(1.26);
});

it("abrevia ambos extremos del hash y admite una longitud personalizada", () => {
  expect(shortHash("0123456789abcdef")).toBe("012345…abcdef");
  expect(shortHash("0123456789abcdef", 3)).toBe("012…def");
  expect(shortHash()).toBe("");
});

it("normaliza acentos, mayúsculas y separadores y limita el slug a 40 caracteres", () => {
  expect(slugify(" ¡Música  &  Percusión! ")).toBe("musica-percusion");
  expect(slugify("a".repeat(41))).toBe("a".repeat(40));
});

it("enlaza cada recurso con su ruta en el explorador de testnet", () => {
  const base = "https://stellar.expert/explorer/testnet";
  expect(explorerTx("abc")).toBe(`${base}/tx/abc`);
  expect(explorerContract("contrato")).toBe(`${base}/contract/contrato`);
  expect(explorerAccount("cuenta")).toBe(`${base}/account/cuenta`);
});
