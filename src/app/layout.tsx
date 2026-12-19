import type { Metadata, Viewport } from "next";
import { Poppins, Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { TabBar } from "@/components/TabBar";
import { Hydrated } from "@/components/Hydrated";
import { RegisterSW } from "@/components/RegisterSW";
import { BRAND } from "@/config/brand";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.name} · ${BRAND.slogan}`,
  description: BRAND.pitch,
};

export const viewport: Viewport = { themeColor: "#FFF8E7", width: "device-width", initialScale: 1, viewportFit: "cover" };

// Móvil primero: la app vive en una columna de teléfono, centrada en pantallas grandes.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${poppins.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#ece4d0] font-sans">
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <div className="relative mx-auto min-h-screen max-w-[480px] bg-crema pb-[110px] shadow-[0_0_40px_#18133715]">
          <main id="contenido" tabIndex={-1} className="px-6 pt-6 outline-none">
            <Hydrated>{children}</Hydrated>
          </main>
        </div>
        <RegisterSW />
        <Suspense>
          <TabBar />
        </Suspense>
      </body>
    </html>
  );
}
