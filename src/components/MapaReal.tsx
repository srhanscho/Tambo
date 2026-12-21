"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { GeoJSON, MapContainer, Marker, TileLayer, Tooltip } from "react-leaflet";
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

/** Mapa real del Atlántico (teselas de OpenStreetMap, sin llave), delimitado al departamento, con un tambor ilustrado por organización. */
export default function MapaReal({ d, beat = "", onPick, interactivo = true, className = "" }: { d: DB; beat?: string; onPick?: (slug: string) => void; interactivo?: boolean; className?: string }) {
  const oscuro = useOscuro();
  // Next guarda la página al navegar y la vuelve a mostrar al ir atrás: los efectos se desmontan y montan,
  // pero el mapa de Leaflet ya quedó destruido. Una llave nueva en cada montaje crea un mapa limpio.
  const [montaje, setMontaje] = useState(0);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reiniciar el mapa al volver a mostrarse
  useEffect(() => setMontaje((n) => n + 1), []);
  const max = Math.max(1, ...d.orgs.map((o) => actividad(d, o.slug)));
  // Varias organizaciones en el mismo municipio: se reparten en un círculo pequeño para que no se tapen.
  const porMunicipio = new Map<string, number>();
  const posiciones = d.orgs.map((o) => {
    const [lon, lat] = MUNICIPIOS[o.municipio] || MUNICIPIOS.Barranquilla;
    const i = porMunicipio.get(o.municipio) ?? 0;
    porMunicipio.set(o.municipio, i + 1);
    const ang = i * 2.4;
    const r = i === 0 ? 0 : 0.018 + i * 0.004;
    return [lat + Math.sin(ang) * r, lon + Math.cos(ang) * r] as [number, number];
  });
  if (montaje === 0) return <div className={`tambo-mapa ${className}`} />;
  return (
    <MapContainer
      key={montaje}
      bounds={CAJA}
      maxBounds={CAJA}
      maxBoundsViscosity={1}
      minZoom={9}
      maxZoom={14}
      zoomSnap={0.25}
      scrollWheelZoom={false}
      dragging={interactivo}
      zoomControl={interactivo}
      doubleClickZoom={interactivo}
      touchZoom={interactivo}
      keyboard={interactivo}
      attributionControl
      className={`tambo-mapa ${className}`}
    >
      {/* CARTO ahora pide llave; OpenStreetMap no. En oscuro se invierten las teselas con CSS. */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        className={oscuro ? "tambo-teselas-oscuras" : undefined}
      />
      <GeoJSON data={MASCARA} interactive={false} style={{ stroke: false, fillColor: oscuro ? "#05040f" : COLORS.noche, fillOpacity: oscuro ? 0.55 : 0.28 }} />
      <GeoJSON
        key={oscuro ? "o" : "c"}
        data={LIMITE}
        interactive={false}
        style={{ color: COLORS.mango, weight: 3, dashArray: "6 6", fillColor: COLORS.caribe, fillOpacity: 0.06 }}
      />
      {d.orgs.map((o, i) => {
        const tam = Math.round(24 + (actividad(d, o.slug) / max) * 12);
        return (
          <Marker
            key={o.slug}
            position={posiciones[i]}
            icon={tambor(tam, beat === o.slug, o.name)}
            keyboard={interactivo}
            title={o.name}
            eventHandlers={onPick ? { click: () => onPick(o.slug) } : undefined}
          >
            <Tooltip direction="top" offset={[0, -tam * 0.7]}>
              <b>{o.name}</b>
              <br />
              {o.municipio}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
