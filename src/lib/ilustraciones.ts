// Ilustraciones de Tambó (public/ilus). Cada causa toma la que mejor cuenta su historia.
export type Ilus =
  | "magdalena"
  | "carnaval"
  | "huertas"
  | "biblioteca"
  | "acordeon"
  | "artesanias"
  | "futbol"
  | "manglares"
  | "cumbia";

export const ILUS: Record<Ilus, { w: number; h: number; alt: string }> = {
  magdalena: { w: 1600, h: 533, alt: "Río Magdalena con el puente Pumarejo y una canoa" },
  carnaval: { w: 1600, h: 533, alt: "Máscara de marimonda y casas del Carnaval de Barranquilla" },
  huertas: { w: 1200, h: 675, alt: "Huacal con tomates y pimentones en una huerta de patio" },
  biblioteca: { w: 1200, h: 675, alt: "Libros abiertos frente al río y el puente Pumarejo" },
  acordeon: { w: 900, h: 900, alt: "Acordeón vallenato entre palmeras y flores de cayena" },
  artesanias: { w: 900, h: 900, alt: "Canastos tejidos de Usiacurí" },
  futbol: { w: 900, h: 900, alt: "Balón de fútbol sobre una cancha de barrio" },
  manglares: { w: 700, h: 1244, alt: "Garza blanca en un manglar del Caribe" },
  cumbia: { w: 700, h: 1244, alt: "Tambor alegre y maracas frente al puente Pumarejo" },
};

export const ilusSrc = (i: Ilus) => `/ilus/${i}.webp`;

// Palabras que delatan el tema de una causa.
const TEMAS: [RegExp, Ilus][] = [
  [/manglar|garza|ciénaga|cienaga/i, "manglares"],
  [/huerta|siembra|semilla|aliment|cultivo/i, "huertas"],
  [/tambor|danza|cumbia|percusi|baile|music|música/i, "cumbia"],
  [/acorde|vallenat|canci/i, "acordeon"],
  [/artesan|tejid|canasto|palma|iraca/i, "artesanias"],
  [/bibliotec|lectur|libro|escuel|educa/i, "biblioteca"],
  [/fútbol|futbol|deporte|cancha|balón|balon/i, "futbol"],
  [/carnaval|máscara|mascara|disfraz/i, "carnaval"],
  [/río|rio|magdalena|pesca|canoa/i, "magdalena"],
];
const RESPALDO: Ilus[] = ["carnaval", "magdalena", "biblioteca", "acordeon", "futbol"];

/** Portada de una causa según su título y descripción. Sin coincidencia, una fija según su id. */
export function portadaDe(p: { id: string; title: string; description?: string }): Ilus {
  const texto = `${p.title} ${p.description ?? ""}`;
  const tema = TEMAS.find(([re]) => re.test(texto));
  if (tema) return tema[1];
  const n = [...p.id].reduce((s, c) => s + c.charCodeAt(0), 0);
  return RESPALDO[n % RESPALDO.length];
}
