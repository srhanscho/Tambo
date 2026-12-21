import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Novedades · ${BRAND.name}`,
  description: "Los hitos cumplidos y los fondos entregados en las causas de Tambó.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
