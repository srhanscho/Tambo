"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ROLE_INFO, roleStore, WELCOME_KEY } from "@/lib/role";

/** Entrada: lleva a la última vista usada o, la primera vez, a la bienvenida. */
export default function Entrada() {
  const router = useRouter();
  useEffect(() => {
    const destino = localStorage.getItem(WELCOME_KEY) ? ROLE_INFO[roleStore.get()].home : "/bienvenida";
    // Sin señal, la navegación interna de Next falla: la carga completa sí la responde el service worker.
    if (navigator.onLine) router.replace(destino);
    else window.location.replace(destino);
  }, [router]);
  return null;
}
