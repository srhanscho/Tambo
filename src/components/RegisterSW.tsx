"use client";
import { useEffect, useState } from "react";

/** Registra el service worker en producción y avisa cuando no hay conexión. */
export function RegisterSW() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <p role="status" className="fixed inset-x-0 top-0 z-50 mx-auto max-w-[480px] bg-noche py-1.5 text-center text-xs text-crema">
      Sin señal: ves lo último guardado. Los aportes esperan a que vuelva la conexión.
    </p>
  );
}
