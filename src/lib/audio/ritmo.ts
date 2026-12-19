import { VOICES, type Pattern, type Voice } from "./drums";

/**
 * Convierte el hash de una transacción de Stellar (64 hex) en un ritmo único y reproducible.
 * Cualquiera puede tomar el hash desde el explorador y regenerar exactamente el mismo ritmo.
 */
export function ritmoFromHash(hash: string): Pattern {
  const hex = (hash || "0".repeat(64)).replace(/[^0-9a-f]/gi, "").padEnd(64, "0").toLowerCase();
  const bytes = Array.from({ length: 32 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
  const hits = {} as Record<Voice, number[]>;
  VOICES.forEach((v, vi) => {
    const bits = (bytes[vi * 2] << 8) | bytes[vi * 2 + 1];
    const steps: number[] = [];
    for (let s = 0; s < 16; s++) if ((bits >> (15 - s)) & 1) steps.push(s);
    hits[v] = steps;
  });
  // Reglas musicales para que siempre "suene a algo"
  if (!hits.tambora.includes(0)) hits.tambora.unshift(0);
  hits.tambora = hits.tambora.filter((s) => s % 2 === 0).slice(0, 4);
  hits.llamador = Array.from(new Set([...hits.llamador.filter((s) => s % 4 === 2), 6, 14])).sort((a, b) => a - b);
  hits.guache = Array.from(new Set([...hits.guache, 0, 4, 8, 12])).sort((a, b) => a - b);
  if (hits.alegre.length < 3) hits.alegre = [0, 3, 6, 11, 14];

  const bpm = 88 + (bytes[8] % 40);
  const melody: (number | null)[] = [];
  for (let i = 0; i < 16; i++) {
    // Los últimos 7 bytes se mezclan con los primeros pasos para usar el hash completo.
    const b = bytes[9 + i] ^ (bytes[25 + i] ?? 0);
    melody.push(b % 3 === 0 ? null : b % 8);
  }
  return { bpm, steps: 16, bars: 2, hits, melody };
}
