"use client";
import { useEffect, useState } from "react";

/** Registra el service worker en producción y avisa cuando no hay conexión. */
export function RegisterSW() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    // Si una pieza de la app ya no existe porque se publicó una versión nueva, recarga una vez.
    const chunk = (e: PromiseRejectionEvent | ErrorEvent) => {
      const m = String("reason" in e ? (e.reason?.message ?? e.reason) : e.message);
      if (/ChunkLoadError|Failed to load chunk|Loading chunk/i.test(m) && !sessionStorage.getItem("tambo-recarga")) {
        sessionStorage.setItem("tambo-recarga", "1");
        window.location.reload();
      }
    };
    const limpiar = setTimeout(() => sessionStorage.removeItem("tambo-recarga"), 10000);
    window.addEventListener("unhandledrejection", chunk);
    window.addEventListener("error", chunk);
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener("unhandledrejection", chunk);
      window.removeEventListener("error", chunk);
      clearTimeout(limpiar);
    };
  }, []);
  if (!offline) return null;
  return (
    <p role="status" className="fixed inset-x-0 top-0 z-50 mx-auto max-w-[480px] bg-noche py-1.5 text-center text-xs text-crema">
      Sin señal: ves lo último guardado. Los aportes esperan a que vuelva la conexión.
    </p>
  );
}
