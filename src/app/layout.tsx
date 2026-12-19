import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Hydrated } from "@/components/Hydrated";
import { BRAND } from "@/config/brand";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.name} · ${BRAND.slogan}`,
  description: BRAND.pitch,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${poppins.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Suspense fallback={<div className="h-16 border-b-2 border-noche" />}>
          <Header />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Hydrated>{children}</Hydrated>
        </main>
        <footer className="border-t-2 border-noche/10 py-6 text-center text-sm text-noche/60">
          {BRAND.name} · {BRAND.slogan} · Barranquilla, Colombia · Hecho para {BRAND.foundation}
        </footer>
      </body>
    </html>
  );
}
