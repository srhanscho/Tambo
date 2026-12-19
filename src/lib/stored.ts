"use client";
import { useSyncExternalStore } from "react";

/** Valor pequeño guardado en el navegador y compartido entre componentes y pestañas. */
export function stored<T extends string>(key: string, fallback: T, valid: (v: string) => v is T) {
  const listeners = new Set<() => void>();
  const get = (): T => {
    if (typeof window === "undefined") return fallback;
    const raw = localStorage.getItem(key);
    return raw !== null && valid(raw) ? raw : fallback;
  };
  const notify = () => listeners.forEach((l) => l());
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  };
  return {
    get,
    set(v: T) {
      localStorage.setItem(key, v);
      notify();
    },
    clear() {
      localStorage.removeItem(key);
      notify();
    },
    use: () => useSyncExternalStore(subscribe, get, () => fallback),
  };
}
