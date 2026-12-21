"use client";
import { useEffect } from "react";
import { Mascota } from "@/components/Mascota";
import { Icon } from "@/components/Icon";

// Si una pantalla falla, Tambó lo dice y deja reintentar en vez de quedarse cargando.
export default function ErrorPantalla({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    // Tras publicar una versión nueva, una pestaña abierta pide piezas que ya no existen.
    // Recargamos una sola vez para traer la versión actual en vez de quedarnos cargando.
    if (/ChunkLoadError|Failed to load chunk|Loading chunk/i.test(`${error.name} ${error.message}`) && !sessionStorage.getItem("tambo-recarga")) {
      sessionStorage.setItem("tambo-recarga", "1");
      window.location.reload();
    }
  }, [error]);
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-16 text-center">
      <Mascota pose="duerme" size={140} />
      <h1 className="title">Se nos desafinó algo</h1>
      <p className="text-label2">Vuelve a intentarlo. Tus aportes y recibos siguen guardados.</p>
      {/* El detalle ayuda a reportar el fallo exacto desde el celular. */}
      <details className="w-full text-left text-xs text-label2">
        <summary className="cursor-pointer text-center">Detalle para reportar</summary>
        <p className="mt-2 font-mono break-all">{error.name}: {error.message}{error.digest ? ` · ${error.digest}` : ""}</p>
      </details>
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
