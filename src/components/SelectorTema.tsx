"use client";
import { aplicarTema, useTema, type Tema } from "@/lib/tema";
import { Icon, type IconName } from "./Icon";

const OPCIONES: { valor: Tema; texto: string; icono: IconName }[] = [
  { valor: "sistema", texto: "Sistema", icono: "monitor" },
  { valor: "claro", texto: "Claro", icono: "sun" },
  { valor: "oscuro", texto: "Oscuro", icono: "moon" },
];

/** Control segmentado al estilo iOS para elegir la apariencia. */
export function SelectorTema() {
  const tema = useTema();
  return (
    <div role="radiogroup" aria-label="Apariencia" className="grid grid-cols-3 gap-1 rounded-[14px] bg-[var(--color-fill)] p-1">
      {OPCIONES.map((o) => (
        <button
          key={o.valor}
          role="radio"
          aria-checked={tema === o.valor}
          onClick={() => aplicarTema(o.valor)}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-[15px] font-semibold transition ${tema === o.valor ? "bg-white shadow-[0_2px_8px_var(--color-sombra)]" : "text-label2"}`}
        >
          <Icon name={o.icono} size={17} /> {o.texto}
        </button>
      ))}
    </div>
  );
}
