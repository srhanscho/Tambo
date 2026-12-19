"use client";
import { VOICES, VOICE_LABEL, type Pattern } from "@/lib/audio/drums";

const COLORS = ["bg-coral", "bg-mango", "bg-caribe", "bg-caribe"];

/** Partitura de puntos: 4 voces x 16 pasos. */
export function RhythmGrid({ pattern, active = -1, compact = false }: { pattern: Pattern; active?: number; compact?: boolean }) {
  return (
    <div className="space-y-1.5">
      {VOICES.map((v, vi) => (
        <div key={v} className="flex items-center gap-2">
          {!compact && <span className="w-24 shrink-0 text-xs font-semibold text-noche/70">{VOICE_LABEL[v]}</span>}
          <div className="grid flex-1 grid-cols-16 gap-1">
            {Array.from({ length: 16 }, (_, s) => {
              const on = pattern.hits[v].includes(s);
              return (
                <span
                  key={s}
                  className={`aspect-square rounded-full transition-all ${on ? COLORS[vi] : "bg-noche/10"} ${
                    active === s ? (on ? "scale-125 ring-2 ring-noche" : "bg-noche/30") : ""
                  } ${s % 4 === 0 && !on ? "bg-noche/20" : ""}`}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
