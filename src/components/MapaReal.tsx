"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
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

/** Mapa real del Atlántico (OpenStreetMap vía CARTO), delimitado al departamento, con un tambor ilustrado por organización. */
export default function MapaReal({ d, beat = "", onPick, interactivo = true, className = "" }: { d: DB; beat?: string; onPick?: (slug: string) => void; interactivo?: boolean; className?: string }) {
  const oscuro = useOscuro();
  const max = Math.max(1, ...d.orgs.map((o) => actividad(d, o.slug)));
  const estilo = oscuro ? "dark_all" : "rastertiles/voyager";
  return (
    <MapContainer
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
      <TileLayer
        key={estilo}
        url={`https://{s}.basemaps.cartocdn.com/${estilo}/{z}/{x}/{y}{r}.png`}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains="abcd"
      />
      <GeoJSON data={MASCARA} interactive={false} style={{ stroke: false, fillColor: oscuro ? "#05040f" : COLORS.noche, fillOpacity: oscuro ? 0.55 : 0.28 }} />
      <GeoJSON
        key={oscuro ? "o" : "c"}
        data={LIMITE}
        interactive={false}
        style={{ color: COLORS.mango, weight: 3, dashArray: "6 6", fillColor: COLORS.caribe, fillOpacity: 0.06 }}
      />
      {d.orgs.map((o) => {
        const [lon, lat] = MUNICIPIOS[o.municipio] || MUNICIPIOS.Barranquilla;
        const tam = Math.round(40 + (actividad(d, o.slug) / max) * 26);
        return (
          <Marker
            key={o.slug}
            position={[lat, lon]}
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
