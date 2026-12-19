"use client";
import dynamic from "next/dynamic";
import { POLLAR_KEY } from "@/lib/pollar";

const PollarSession = dynamic(() => import("./PollarSession"), { ssr: false });

/** Activa Pollar en toda la app. Sin clave configurada no se carga. */
export function PollarBridge() {
  return POLLAR_KEY ? <PollarSession /> : null;
}
