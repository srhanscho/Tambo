"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mascota, type Pose } from "./Mascota";
import { hit } from "@/lib/audio/drums";

type Tip = { pose: Pose; text: string };

// Lo que Tambó le dice a la persona en cada pantalla. Frases cortas, en voz costeña y cercana.
const TIPS: { match: (p: string) => boolean; tip: Tip }[] = [
  { match: (p) => p === "/donante", tip: { pose: "saluda", text: "¡Ajá! Escoge una causa y suena tu primer golpe de tambor." } },
  { match: (p) => p.startsWith("/causas"), tip: { pose: "investiga", text: "Las causas con Sello Renova ya pasaron la formación de la fundación." } },
  { match: (p) => p.startsWith("/proyecto"), tip: { pose: "corre", text: "Tu plata queda guardada y se libera por etapas, solo con soportes aprobados." } },
  { match: (p) => p.startsWith("/mi-ritmo"), tip: { pose: "baila", text: "Cada aporte tiene su propio ritmo. ¡Dale play y escúchalo!" } },
  { match: (p) => p.startsWith("/ritmo") || p.startsWith("/recibo"), tip: { pose: "celebra", text: "¡Eso es! Guarda tu recibo o compártelo con tu gente." } },
  { match: (p) => p.startsWith("/novedades"), tip: { pose: "lee", text: "Aquí te cuento cuando una causa libera una etapa." } },
  { match: (p) => p.startsWith("/perfil"), tip: { pose: "abraza", text: "Entra con tu correo o con Google y tus aportes irán de verdad a la red." } },
  { match: (p) => p === "/organizacion", tip: { pose: "lee", text: "Termina los tres módulos y la fundación te entrega el Sello." } },
  { match: (p) => p.startsWith("/organizacion/campana"), tip: { pose: "ahorra", text: "Divide la meta en etapas claras. Yo te ayudo a armarlas." } },
  { match: (p) => p.startsWith("/organizacion/evidencias"), tip: { pose: "riega", text: "Sube la factura o la foto. En la cadena solo queda su huella." } },
  { match: (p) => p.startsWith("/fundacion"), tip: { pose: "investiga", text: "Revisa la evidencia y libera la etapa. ¡La cumbia suena sola!" } },
  { match: (p) => p.startsWith("/verificar") || p.startsWith("/sello"), tip: { pose: "investiga", text: "Consulto el contrato del Sello en Stellar, sin pedir datos personales." } },
  { match: (p) => p.startsWith("/mapa") || p.startsWith("/impacto"), tip: { pose: "corre", text: "Así va sonando el Atlántico, municipio por municipio." } },
];

const HIDDEN = ["/", "/app", "/bienvenida"];

/** Tambó acompaña cada pantalla: aparece, saluda con un consejo y suena si lo tocas. */
export function TamboCompanion() {
  const path = usePathname();
  const tip = TIPS.find((t) => t.match(path))?.tip ?? { pose: "original" as Pose, text: "¡Aquí estoy! Tócame y suena el tambor." };
  const [open, setOpen] = useState(true);
  const [seenPath, setSeenPath] = useState(path);
  const [bounce, setBounce] = useState(0);

  // En cada pantalla nueva el globo vuelve a aparecer…
  if (seenPath !== path) {
    setSeenPath(path);
    setOpen(true);
  }
  // …y se esconde solo a los pocos segundos.
  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 6000);
    return () => clearTimeout(t);
  }, [path]);

  if (HIDDEN.includes(path)) return null;
  // Sube un poco donde hay un botón fijo abajo, y baja donde no hay barra de pestañas.
  const pos = path.startsWith("/proyecto") ? "bottom-[168px]" : path.startsWith("/fundacion") ? "bottom-6" : "bottom-[100px]";

  // En escritorio Tambó vive en la esquina inferior derecha del contenido, nunca sobre la barra lateral:
  // en ventanas bajas la barra llega hasta el fondo y el globo tapaba "Perfil" y "Cambiar de vista".
  const lateral = "lg:right-8 lg:bottom-8";

  function tap() {
    hit("alegre", 0, 0.8);
    hit("llamador", 0.12, 0.6);
    setBounce((b) => b + 1);
    setOpen((o) => !o);
  }

  return (
    <div className={`pointer-events-none fixed right-4 ${pos} z-[60] flex items-end gap-2 print:hidden max-lg:in-[body:has(.paso-aporte,[role=dialog])]:hidden ${lateral}`}>
      <p
        role="status"
        aria-live="polite"
        className={`glass pointer-events-auto max-w-[230px] rounded-[18px] rounded-br-[6px] px-4 py-3 text-[15px] leading-5 shadow-[0_8px_30px_#18133722] ring-1 ring-[var(--color-separator)] transition-all duration-300 ease-out ${open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
      >
        <b className="block text-[13px] text-fucsia">Tambó</b>
        {tip.text}
      </p>
      <button
        onClick={tap}
        aria-label={open ? "Ocultar consejo de Tambó" : "Ver consejo de Tambó"}
        aria-expanded={open}
        className="pointer-events-auto grid h-14 w-14 shrink-0 cursor-pointer place-items-center rounded-full bg-white lg:h-[72px] lg:w-[72px] shadow-[0_8px_24px_#18133726] ring-1 ring-[var(--color-separator)] transition-transform active:scale-90"
      >
        <span key={bounce} className="tambo-bob block">
          <Mascota pose={tip.pose} size={60} className="h-12 w-12 lg:h-[60px] lg:w-[60px]" />
        </span>
      </button>
    </div>
  );
}
