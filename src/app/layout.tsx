import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Hydrated } from "@/components/Hydrated";
import { BRAND } from "@/config/brand";

const display = Baloo_2({ variable: "--font-display", subsets: ["latin"], weight: ["600", "800"] });
const body = Nunito({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.name} · ${BRAND.slogan}`,
  description: BRAND.pitch,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Suspense fallback={<div className="h-16 border-b-2 border-noche" />}>
          <Header />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Hydrated>{children}</Hydrated>
        </main>
        <footer className="border-t-2 border-noche/10 py-6 text-center text-sm text-noche/60">
          {BRAND.name} · Hecho en Barranquilla para {BRAND.foundation} · Stellar Testnet + Trustless Work
        </footer>
      </body>
    </html>
  );
}
