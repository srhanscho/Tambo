import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Mapa del Atlántico · ${BRAND.name}`,
  description: "Cada organización comunitaria es un tambor en su municipio. Toca el mapa y escucha dónde hay más actividad.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
