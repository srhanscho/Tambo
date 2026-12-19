"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ROLE_INFO, roleStore, WELCOME_KEY } from "@/lib/role";

/** Entrada: lleva a la última vista usada o, la primera vez, a la bienvenida. */
export default function Entrada() {
  const router = useRouter();
  useEffect(() => {
    router.replace(localStorage.getItem(WELCOME_KEY) ? ROLE_INFO[roleStore.get()].home : "/bienvenida");
  }, [router]);
  return null;
}
