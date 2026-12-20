import type { Metadata, Viewport } from "next";
import { Poppins, Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { TabBar } from "@/components/TabBar";
import { Hydrated } from "@/components/Hydrated";
import { PollarBridge } from "@/components/PollarBridge";
import { RegisterSW } from "@/components/RegisterSW";
import { TamboCompanion } from "@/components/TamboCompanion";
import { BRAND } from "@/config/brand";
import { SCRIPT_TEMA } from "@/lib/tema-script";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.name} · ${BRAND.slogan}`,
  description: BRAND.pitch,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF8E7" },
    { media: "(prefers-color-scheme: dark)", color: "#0F0C24" },
  ], width: "device-width", initialScale: 1, viewportFit: "cover" };

// En escritorio solo reservamos espacio lateral si hay barra de pestañas.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${poppins.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full bg-lienzo font-sans">
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <div className="relative mx-auto min-h-screen max-w-[480px] bg-crema pb-[110px] shadow-[0_0_60px_var(--color-sombra)] lg:max-w-none lg:pb-0 lg:has-[~nav]:pb-28 lg:has-[~nav]:pl-56">
          <main id="contenido" tabIndex={-1} className="px-6 pt-6 outline-none lg:mx-auto lg:max-w-3xl lg:py-8 lg:has-[.vista-amplia]:max-w-[1360px] lg:has-[.vista-amplia]:px-10 lg:has-[.paso-aporte]:grid lg:has-[.paso-aporte]:min-h-screen lg:has-[.paso-aporte]:place-items-center">
            <Hydrated>{children}</Hydrated>
          </main>
        </div>
        <RegisterSW />
        <PollarBridge />
        {/* Dependen de la ruta: la entrada redirige antes de que terminen de hidratar, así que solo se pintan en el navegador. */}
        <Suspense>
          <Hydrated fallback={null}>
            <TabBar />
            <TamboCompanion />
          </Hydrated>
        </Suspense>
      </body>
    </html>
  );
}
