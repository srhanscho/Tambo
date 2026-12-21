/** Posiciones aproximadas (lon, lat) de los municipios del Atlántico. */
export type LonLat = [number, number];

/**
 * Reparte en un círculo pequeño las organizaciones que comparten municipio,
 * para que sus tambores no queden uno encima del otro. Devuelve [lat, lon].
 */
export function repartir(municipios: string[], ubicar: (m: string) => LonLat): [number, number][] {
  const vistos = new Map<string, number>();
  return municipios.map((m) => {
    const [lon, lat] = ubicar(m);
    const i = vistos.get(m) ?? 0;
    vistos.set(m, i + 1);
    if (i === 0) return [lat, lon];
    const ang = i * 2.4;
    const r = 0.018 + i * 0.004;
    return [lat + Math.sin(ang) * r, lon + Math.cos(ang) * r];
  });
}

/** Tamaño del tambor en px según la actividad: entre 24 y 36. */
export const tamTambor = (actividad: number, max: number) => Math.round(24 + Math.min(1, Math.max(0, actividad) / Math.max(1, max)) * 12);
