"use client";
import { useSyncExternalStore } from "react";

/** Preferencia guardada: sistema (sin atributo), claro u oscuro. */
export type Tema = "sistema" | "claro" | "oscuro";
import { CLAVE_TEMA as CLAVE } from "./tema-script";

export function temaGuardado(): Tema {
  if (typeof window === "undefined") return "sistema";
  const t = localStorage.getItem(CLAVE);
  return t === "claro" || t === "oscuro" ? t : "sistema";
}

export function aplicarTema(t: Tema) {
  if (t === "sistema") {
    localStorage.removeItem(CLAVE);
    delete document.documentElement.dataset.tema;
  } else {
    localStorage.setItem(CLAVE, t);
    document.documentElement.dataset.tema = t;
  }
  window.dispatchEvent(new Event("tambo-tema"));
}


function oscuroAhora() {
  const t = document.documentElement.dataset.tema;
  if (t === "oscuro") return true;
  if (t === "claro") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function suscribir(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  window.addEventListener("tambo-tema", cb);
  return () => {
    mq.removeEventListener("change", cb);
    window.removeEventListener("tambo-tema", cb);
  };
}

/** true cuando la app se está viendo en oscuro (por el sistema o por elección). */
export function useOscuro() {
  return useSyncExternalStore(suscribir, oscuroAhora, () => false);
}

/** Preferencia elegida por la persona, para el selector de Perfil. */
export function useTema(): Tema {
  return useSyncExternalStore(suscribir, temaGuardado, () => "sistema");
}
