import { expect, it } from "vitest";
import { ritmoFromHash } from "./ritmo";

const ceros = "0".repeat(64);
const efes = "f".repeat(64);
const mixto = "0123456789abcdef".repeat(4);

it("reproduce el mismo ritmo para el mismo hash", () => {
  expect(ritmoFromHash(mixto)).toEqual(ritmoFromHash(mixto));
});

it("genera ritmos distintos para ceros y efes", () => {
  expect(ritmoFromHash(ceros)).not.toEqual(ritmoFromHash(efes));
});

it("distingue hashes que solo difieren en el último dígito", () => {
  expect(ritmoFromHash(ceros)).not.toEqual(ritmoFromHash("0".repeat(63) + "1"));
});

it.each([
  ["vacío", ""],
  ["ceros", ceros],
  ["efes", efes],
  ["mixto", mixto],
  ["tempo máximo", "0".repeat(16) + "27" + "0".repeat(46)],
])("incluye la tambora en el paso 0 y mantiene de 88 a 127 bpm con hash %s", (_, hash) => {
  const { hits, bpm } = ritmoFromHash(hash);
  expect(hits.tambora).toContain(0);
  expect(bpm).toBeGreaterThanOrEqual(88);
  expect(bpm).toBeLessThanOrEqual(127);
});
