"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/types";
import { db } from "@/lib/store";
import { mergeMilestoneStates, readEscrow, type EscrowState } from "@/lib/escrow";
import { usd } from "@/lib/format";

/**
 * Sincroniza el estado real del escrow de Trustless Work con los hitos del store.
 * Solo se muestra cuando el proyecto tiene contractId; el modo demo no cambia.
 */
export function EscrowSync({ project }: { project: Project }) {
  const contractId = project.contractId;
  const [state, setState] = useState<EscrowState | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [at, setAt] = useState("");
  const latest = useRef(project);
  const alive = useRef(true);
  const gen = useRef(0);

  useEffect(() => {
    latest.current = project;
  });

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const sync = useCallback(async () => {
    if (!contractId) return;
    const token = ++gen.current;
    setBusy(true);
    setErr("");
    try {
      const next = await readEscrow(contractId);
      // Ignora respuestas tardías si el componente se desmontó o cambió el contrato.
      if (!alive.current || token !== gen.current) return;
      setState(next);
      const current = db.get().projects.find((x) => x.id === latest.current.id);
      if (current) {
        const milestones = mergeMilestoneStates(current.milestones, next.milestones);
        // Solo escribe si algún hito cambió, para no provocar renders en bucle.
        if (milestones.some((m, i) => m !== current.milestones[i])) {
          db.upsertProject({ ...current, milestones });
        }
      }
      setAt(new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }));
    } catch (e) {
      if (alive.current && token === gen.current) setErr((e as Error).message);
    } finally {
      if (alive.current && token === gen.current) setBusy(false);
    }
  }, [contractId]);

  useEffect(() => {
    if (!contractId) return;
    const t = setTimeout(sync, 0);
    return () => {
      clearTimeout(t);
      gen.current += 1;
    };
  }, [contractId, sync]);

  if (!contractId) return null;

  return (
    <div className="card space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-noche/50 uppercase">Escrow en Trustless Work</p>
          <p className="font-display text-xl font-extrabold">
            {state ? `Saldo: ${usd(state.balanceUsd)}` : busy ? "Leyendo el escrow…" : "Sin datos del escrow"}
          </p>
          {at && <p className="text-xs text-noche/50">Actualizado a las {at}</p>}
        </div>
        <button className="btn-ghost text-sm" disabled={busy} onClick={sync}>
          {busy ? "Actualizando…" : "Actualizar"}
        </button>
      </div>
      {err && <p className="text-sm text-coral">{err}</p>}
    </div>
  );
}
