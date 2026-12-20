"use client";
import { Mascota } from "@/components/Mascota";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleButton, Icon, type IconName } from "@/components/Icon";
import { DrumHitos, STATUS_UI } from "@/components/DrumHitos";
import { isPublic, projectTotals, useDB } from "@/lib/store";
import { cop } from "@/lib/format";

const CHIP: { icon: IconName; bg: string }[] = [
  { icon: "leaf", bg: "bg-caribe" },
  { icon: "music", bg: "bg-mango" },
  { icon: "heart", bg: "bg-coral" },
];

/** 02 · Inicio de la vista de donante */
export default function Inicio() {
  const d = useDB();
  const router = useRouter();

  // La causa destacada es la que recibió el aporte más reciente.
  const last = (id: string) => projectTotals(d, id).dons.reduce((m, x) => (x.at > m ? x.at : m), "");
  const ranked = d.projects.filter(isPublic).sort((a, b) => last(b.id).localeCompare(last(a.id)));
  const featured = ranked[0];
  const others = ranked.slice(1);
  const anySimulated = d.projects.some((p) => p.simulated);

  return (
    <div className="vista-amplia space-y-4 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_1fr] lg:items-start lg:gap-x-6 lg:gap-y-4 lg:space-y-0">
      <div className="flex items-start justify-between lg:col-span-2">
        <div>
          <h1 className="h-screen-title">¡Hola!</h1>
          <p className="flex items-center gap-1 text-sm">
            <Icon name="pin" size={16} /> Barranquilla, Atlántico
          </p>
        </div>
        <CircleButton icon="bell" label="Novedades" onClick={() => router.push("/novedades")} />
      </div>

      <section aria-label="Tambó te saluda" className="soft-card flex items-center gap-3 bg-gradient-to-br from-white to-mango/20 p-4 lg:col-span-2">
        <Mascota pose="saluda" size={84} className="tambo-bob shrink-0" />
        <div>
          <p className="font-display text-[20px] leading-6 font-bold">Soy Tambó, tu tambor.</p>
          <p className="text-[15px] leading-5 text-noche/70">Cada aporte suena, queda en Stellar y se libera solo cuando la causa muestra cómo lo usó.</p>
        </div>
      </section>

      {featured && (
        <Link href={`/proyecto/${featured.id}`} className="soft-card block lg:row-span-3">
          <div className="art-hero h-28 lg:h-48" role="img" aria-label="Tambores, maracas y el puente Pumarejo" />
          <div className="p-4">
            <h2 className="font-display text-xl leading-[25px] font-bold tracking-tight">{featured.title}</h2>
            <div className="mt-2 flex justify-between text-sm">
              <b>Progreso por hitos</b>
              <span>{anySimulated ? "Ejemplo · COP" : "COP"}</span>
            </div>
            <div className="flex items-center justify-between">
              <DrumHitos milestones={[...featured.milestones].reverse()} />
              <ul className="space-y-1.5">
                {[...featured.milestones].reverse().map((m, i) => {
                  const ui = STATUS_UI[m.status];
                  return (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="grid h-[30px] w-[30px] place-items-center rounded-full" style={{ background: ui.color }}>
                        <Icon name={ui.icon} size={17} />
                      </span>
                      <span>
                        {ui.label}
                        <br />
                        <b>{cop(m.amountCop)}</b>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Link>
      )}

      <div className="flex items-center justify-between pt-2 lg:col-start-2 lg:pt-0">
        <h2 className="font-display text-xl font-bold">Más causas</h2>
        <Link href="/causas" className="flex h-11 items-center gap-1.5 text-sm font-bold">
          Ver todas <Icon name="right" size={16} />
        </Link>
      </div>
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2 lg:col-start-2 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:p-0 lg:[&>a]:w-full">
        {others.map((p, i) => (
          <Link key={p.id} href={`/proyecto/${p.id}`} className="soft-card flex h-20 w-[152px] shrink-0 items-center gap-2 rounded-[20px] p-2.5">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${CHIP[i % 3].bg}`}>
              <Icon name={CHIP[i % 3].icon} />
            </span>
            <b className="line-clamp-2 text-sm leading-5">{p.title}</b>
          </Link>
        ))}
      </div>

      <Link href="/mapa" className="soft-card flex items-center gap-3.5 lg:col-start-2">
        <MiniMapa />
        <div className="flex-1">
          <h3 className="font-display font-bold">En el Atlántico</h3>
          <p className="text-sm">Explora el mapa</p>
        </div>
        <Icon name="right" size={18} className="mr-4" />
      </Link>
    </div>
  );
}

function MiniMapa() {
  return (
    <svg width={126} height={90} viewBox="0 0 126 90" aria-hidden="true">
      <rect width={126} height={90} fill="#00c7bc" opacity={0.35} />
      <path fill="#fff8e7" d="M0 65L29 51 43 29 62 22 82 9 98 0H126V90H0Z" />
      <path fill="#00c7bc" fillOpacity={0.24} stroke="#00c7bc" d="M20 59L42 31 62 23 81 10 88 29 85 46 71 67 50 79 25 73Z" />
      <path fill="none" stroke="white" strokeWidth={3} d="M8 80L79 13 67 68 43 32M99 48L22 56" />
      <path d="M80 0Q96 26 83 45T40 88" stroke="#00c7bc" strokeWidth={4} fill="none" />
      <g stroke="#181337" strokeWidth={2.5} fill="#ffc93c">
        <circle cx={52} cy={48} r={5} />
        <circle cx={36} cy={63} r={5} />
        <path fill="#FF5A5F" d="M79 36Q61 18 79 12Q97 18 79 36Z" />
        <circle cx={79} cy={21} r={2} fill="#181337" />
      </g>
    </svg>
  );
}
