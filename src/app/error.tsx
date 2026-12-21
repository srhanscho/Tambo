"use client";
import { useEffect } from "react";
import { Mascota } from "@/components/Mascota";
import { Icon } from "@/components/Icon";

// Si una pantalla falla, Tambó lo dice y deja reintentar en vez de quedarse cargando.
export default function ErrorPantalla({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-16 text-center">
      <Mascota pose="duerme" size={140} />
      <h1 className="title">Se nos desafinó algo</h1>
      <p className="text-label2">Vuelve a intentarlo. Tus aportes y recibos siguen guardados.</p>
      <div className="flex gap-2">
        <button className="btn-primary" onClick={() => reset()}>
          <Icon name="refresh" size={18} /> Reintentar
        </button>
        {/* Carga completa a propósito: deja la app limpia después del fallo. */}
        <a className="btn-ghost" href="/donante">
          <Icon name="home" size={18} /> Inicio
        </a>
      </div>
    </div>
  );
}
