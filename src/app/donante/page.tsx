"use client";
import { Mascota } from "@/components/Mascota";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleButton, Icon, type IconName } from "@/components/Icon";
import { DrumHitos, STATUS_UI } from "@/components/DrumHitos";
import { Hero } from "@/components/Hero";
import { MapaAtlantico } from "@/components/MapaAtlantico";
import { BRAND } from "@/config/brand";
import { isPublic, projectTotals, useDB } from "@/lib/store";
import { cop } from "@/lib/format";
import { Ilustracion } from "@/components/Ilustracion";
import { portadaDe } from "@/lib/ilustraciones";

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
    <div className="vista-amplia">
      <div className="space-y-4 lg:hidden">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="h-screen-title">¡Hola!</h1>
            <p className="flex items-center gap-1 text-sm">
              <Icon name="pin" size={16} /> Barranquilla, Atlántico
            </p>
          </div>
          <CircleButton icon="bell" label="Novedades" onClick={() => router.push("/novedades")} />
        </div>

        <section aria-label="Tambó te saluda" className="soft-card flex items-center gap-3 bg-gradient-to-br from-white to-mango/20 p-4">
          <Mascota pose="saluda" size={84} className="tambo-bob shrink-0" />
          <div>
            <p className="font-display text-[20px] leading-6 font-bold">Soy Tambó, tu tambor.</p>
            <p className="text-[15px] leading-5 text-noche/70">Cada aporte suena, queda en Stellar y se libera solo cuando la causa muestra cómo lo usó.</p>
          </div>
        </section>

        {featured && (
          <Link href={`/proyecto/${featured.id}`} className="soft-card block">
            <div className="relative h-36">
              <Ilustracion nombre={portadaDe(featured)} prioridad sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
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

        <div className="flex items-center justify-between pt-2">
          <h2 className="font-display text-xl font-bold">Más causas</h2>
          <Link href="/causas" className="flex h-11 items-center gap-1.5 text-sm font-bold">
            Ver todas <Icon name="right" size={16} />
          </Link>
        </div>
        <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2">
          {others.map((p, i) => (
            <Link key={p.id} href={`/proyecto/${p.id}`} className="soft-card flex h-20 w-[152px] shrink-0 items-center gap-2 rounded-[20px] p-2.5">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${CHIP[i % 3].bg}`}>
                <Icon name={CHIP[i % 3].icon} />
              </span>
              <b className="line-clamp-2 text-sm leading-5">{p.title}</b>
            </Link>
          ))}
        </div>

        <Link href="/mapa" className="soft-card flex items-center gap-3.5">
          <MiniMapa />
          <div className="flex-1">
            <h3 className="font-display font-bold">En el Atlántico</h3>
            <p className="text-sm">Explora el mapa</p>
          </div>
          <Icon name="right" size={18} className="mr-4" />
        </Link>
      </div>

      {/* Escritorio: hero ancho, causas en tarjetas y mapa, como en los mockups */}
      <div className="hidden space-y-6 lg:block">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-noche/60">{BRAND.name}</span>
          <Icon name="right" size={14} />
          <b>Inicio</b>
          <span className="ml-auto text-noche/60">{anySimulated ? "Ejemplo" : ""}</span>
          <span className="flex items-center gap-1"><Icon name="pin" size={16} /> Atlántico</span>
          <CircleButton icon="bell" label="Novedades" onClick={() => router.push("/novedades")} />
        </div>
        <Hero className="h-[264px]">
          <h1 className="font-display text-[40px] leading-[46px] font-bold text-balance tracking-[-1px]">{BRAND.slogan}</h1>
          <p>Apoya proyectos del Caribe colombiano.</p>
          <Link href="/causas" className="btn-primary">
            Explorar causas <Icon name="arrow" />
          </Link>
        </Hero>
        <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6">
          <section aria-labelledby="destacadas">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="destacadas" className="font-display text-2xl font-bold">Causas destacadas</h2>
              <Link href="/causas" className="flex items-center gap-1.5 text-sm font-bold">
                Ver todas <Icon name="right" size={16} />
              </Link>
            </div>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
              {ranked.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <Link href={`/proyecto/${p.id}`} className="soft-card flex h-full flex-col p-5">
                    <span className="flex items-center gap-1.5 text-sm">
                      <Icon name="pin" size={16} /> {d.orgs.find((o) => o.slug === p.orgSlug)?.municipio}
                    </span>
                    <h3 className="mt-2 font-display text-lg leading-6 font-bold">{p.title}</h3>
                    <div className="my-4 grid flex-1 place-items-center">
                      <DrumHitos milestones={p.milestones} />
                    </div>
                    <ul className="space-y-2 text-sm">
                      {p.milestones.map((m, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <Icon name={STATUS_UI[m.status].icon} size={17} /> {STATUS_UI[m.status].label}
                          <b className="ml-auto">{cop(m.amountCop)}</b>
                        </li>
                      ))}
                    </ul>
                    <span className="mt-4 flex items-center justify-between border-t border-noche/10 pt-4 text-sm font-bold">
                      Ver causa <Icon name="arrow" size={18} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="flex flex-col" aria-labelledby="mapa-atlantico">
            <h2 id="mapa-atlantico" className="mb-4 font-display text-2xl font-bold">Mapa del Atlántico</h2>
            <Link href="/mapa" className="soft-card flex flex-1 flex-col justify-between bg-caribe/15 p-3">
              <div className="pointer-events-none relative my-auto h-72 overflow-hidden rounded-[18px] lg:h-80" aria-hidden="true">
                <MapaAtlantico d={d} interactivo={false} className="h-full w-full" />
              </div>
              <span className="flex items-center justify-between rounded-2xl bg-white p-4">
                <span>
                  <b className="font-display">Explora el mapa</b>
                  <small className="block text-sm">{ranked.length} causas publicadas</small>
                </span>
                <Icon name="right" size={18} />
              </span>
            </Link>
          </section>
        </div>
      </div>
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
