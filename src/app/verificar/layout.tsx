import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Verificar un Sello o recibo · ${BRAND.name}`,
  description: "Comprueba en Stellar si una organización tiene el Sello Renova vigente o si un aporte existe.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
