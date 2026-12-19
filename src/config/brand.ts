// Todo lo que tiene que ver con el nombre y la identidad vive aquí.
// Si el equipo cambia el nombre, solo hay que tocar este archivo.
export const BRAND = {
  name: "Tambó",
  slogan: "Cada peso donado suena",
  pitch:
    "Donaciones protegidas en escrow sobre Stellar, liberadas por hitos y verificables por cualquiera. Y cada aporte se escucha.",
  foundation: "Reciclando Sonrisas",
  program: "Renova",
  assistant: "Compa",
  // Tasa de referencia para mostrar pesos. En producción vendría de un oráculo o del anchor.
  copPerUsd: 4000,
} as const;

export const COLORS = {
  mango: "#FFC93C",
  coral: "#FF5A5F",
  manglar: "#1B998B",
  mar: "#2E86AB",
  crema: "#FFF8EC",
  noche: "#1F1B2E",
} as const;
