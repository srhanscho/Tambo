import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Mi ritmo · ${BRAND.name}`,
  description: "Tus aportes hechos desde este navegador, con su recibo y el ritmo único de cada transacción.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
