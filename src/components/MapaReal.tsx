"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import type { Feature, Polygon } from "geojson";
import atlantico from "@/data/atlantico.json";
import type { DB } from "@/lib/types";
import { COLORS } from "@/config/brand";
import { useOscuro } from "@/lib/tema";
import { actividad, MUNICIPIOS } from "./MapaAtlantico";

const LIMITE = atlantico as unknown as Feature<Polygon>;
// Caja del departamento con un poco de aire alrededor: el mapa no deja salir de ahí.
const CAJA: L.LatLngBoundsExpression = [
  [10.18, -75.36],
  [11.17, -74.6],
];
// Todo el mundo menos el Atlántico, para oscurecer lo que queda por fuera.
const MASCARA: Feature<Polygon> = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-80, 5],
        [-70, 5],
        [-70, 15],
        [-80, 15],
        [-80, 5],
      ],
      [...LIMITE.geometry.coordinates[0]].reverse(),
    ],
  },
};

function tambor(tam: number, sonando: boolean, nombre: string) {
  return L.divIcon({
    className: "tambo-marcador",
    iconSize: [tam, tam],
    iconAnchor: [tam / 2, tam * 0.85],
    html: `<span class="tambo-tambor${sonando ? " sonando" : ""}" style="width:${tam}px;height:${tam}px" role="img" aria-label="Tambor de ${nombre.replace(/[<>&"]/g, "")}"><img src="/ilus/tambor-alegre.webp" alt="" width="${tam}" height="${tam}" draggable="false"/></span>`,
  });
}

/** Varias organizaciones en el mismo municipio se reparten en un círculo pequeño para que no se tapen. */
function posiciones(d: DB) {
  const porMunicipio = new Map<string, number>();
  return d.orgs.map((o) => {
    const [lon, lat] = MUNICIPIOS[o.municipio] || MUNICIPIOS.Barranquilla;
    const i = porMunicipio.get(o.municipio) ?? 0;
    porMunicipio.set(o.municipio, i + 1);
    const ang = i * 2.4;
    const r = i === 0 ? 0 : 0.018 + i * 0.004;
    return L.latLng(lat + Math.sin(ang) * r, lon + Math.cos(ang) * r);
  });
}

const escapar = (t: string) => t.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Mapa real del Atlántico (teselas de OpenStreetMap, sin llave), delimitado al departamento, con un tambor ilustrado por organización.
 * Se maneja con Leaflet directo dentro de un solo efecto: el mapa se crea al montar y se destruye al desmontar.
 * Así, cuando Next oculta la página al navegar y la vuelve a mostrar (por ejemplo en iPhone al volver a Inicio),
 * se arma un mapa nuevo en vez de reutilizar uno ya destruido.
 */
export default function MapaReal({ d, beat = "", onPick, interactivo = true, className = "" }: { d: DB; beat?: string; onPick?: (slug: string) => void; interactivo?: boolean; className?: string }) {
  const oscuro = useOscuro();
  const caja = useRef<HTMLDivElement>(null);
  const marcadores = useRef(new Map<string, { m: L.Marker; tam: number; nombre: string }>());
  const onPickRef = useRef(onPick);
  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let mapa: L.Map | null = null;
    const lista = marcadores.current;
    try {
      mapa = L.map(el, {
        maxBounds: CAJA,
        maxBoundsViscosity: 1,
        minZoom: 9,
        maxZoom: 14,
        zoomSnap: 0.25,
        scrollWheelZoom: false,
        dragging: interactivo,
        zoomControl: interactivo,
        doubleClickZoom: interactivo,
        touchZoom: interactivo,
        keyboard: interactivo,
        attributionControl: true,
      });
      mapa.fitBounds(CAJA);
      // CARTO ahora pide llave; OpenStreetMap no. En oscuro se invierten las teselas con CSS.
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        className: oscuro ? "tambo-teselas-oscuras" : "",
      }).addTo(mapa);
      L.geoJSON(MASCARA, { interactive: false, style: { stroke: false, fillColor: oscuro ? "#05040f" : COLORS.noche, fillOpacity: oscuro ? 0.55 : 0.28 } }).addTo(mapa);
      L.geoJSON(LIMITE, { interactive: false, style: { color: COLORS.mango, weight: 3, dashArray: "6 6", fillColor: COLORS.caribe, fillOpacity: 0.06 } }).addTo(mapa);
      const max = Math.max(1, ...d.orgs.map((o) => actividad(d, o.slug)));
      const pos = posiciones(d);
      lista.clear();
      d.orgs.forEach((o, i) => {
        const tam = Math.round(24 + (actividad(d, o.slug) / max) * 12);
        const m = L.marker(pos[i], { icon: tambor(tam, false, o.name), keyboard: interactivo, title: o.name })
          .bindTooltip(`<b>${escapar(o.name)}</b><br/>${escapar(o.municipio)}`, { direction: "top", offset: [0, -tam * 0.7] })
          .on("click", () => onPickRef.current?.(o.slug))
          .addTo(mapa!);
        lista.set(o.slug, { m, tam, nombre: o.name });
      });
    } catch (e) {
      // Si Leaflet falla en algún navegador, la página sigue funcionando sin el mapa.
      console.error("Mapa del Atlántico", e);
    }
    return () => {
      lista.clear();
      mapa?.remove();
    };
  }, [d, oscuro, interactivo]);

  // El tambor que está sonando se agranda sin rehacer el mapa.
  useEffect(() => {
    for (const [slug, { m, tam, nombre }] of marcadores.current) m.setIcon(tambor(tam, slug === beat, nombre));
  }, [beat]);

  return <div ref={caja} className={`tambo-mapa ${className}`} />;
}
