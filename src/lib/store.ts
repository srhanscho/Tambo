"use client";
import { useSyncExternalStore } from "react";
import { SEED } from "./seed";
import type { DB, Donation, Org, Project } from "./types";

// Estado local del demo (localStorage). La fuente de verdad del dinero es el escrow en Stellar;
// esto solo guarda metadatos para pintar la interfaz.
const KEY = "tambo-db-v1";
const listeners = new Set<() => void>();
let cache: DB | null = null;

function load(): DB {
  if (cache) return cache;
  if (typeof window === "undefined") return SEED;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as DB) : structuredClone(SEED);
  } catch {
    cache = structuredClone(SEED);
  }
  return cache!;
}

function save(next: DB) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function useDB(): DB {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
          cache = null;
          cb();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    load,
    () => SEED,
  );
}

export const db = {
  get: load,
  resetDemo() {
    save(structuredClone(SEED));
  },
  upsertOrg(org: Org) {
    const d = load();
    const orgs = d.orgs.some((o) => o.slug === org.slug)
      ? d.orgs.map((o) => (o.slug === org.slug ? org : o))
      : [...d.orgs, org];
    save({ ...d, orgs });
  },
  upsertProject(p: Project) {
    const d = load();
    const projects = d.projects.some((x) => x.id === p.id)
      ? d.projects.map((x) => (x.id === p.id ? p : x))
      : [...d.projects, p];
    save({ ...d, projects });
  },
  updateDonation(id: string, patch: Partial<Donation>) {
    const d = load();
    save({ ...d, donations: d.donations.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  },
  addDonation(don: Donation) {
    const d = load();
    save({ ...d, donations: [...d.donations, don] });
  },
};

export function projectTotals(d: DB, projectId: string) {
  const dons = d.donations.filter((x) => x.projectId === projectId);
  const raisedUsd = dons.reduce((s, x) => s + x.amountUsd, 0);
  const napaUsd = dons.reduce((s, x) => s + x.napaUsd, 0);
  const p = d.projects.find((x) => x.id === projectId);
  const releasedCop = p ? p.milestones.filter((m) => m.status === "liberado").reduce((s, m) => s + m.amountCop, 0) : 0;
  return { dons, raisedUsd, napaUsd, releasedCop };
}

/** Solo las campañas aprobadas por la fundación se muestran a donantes. */
export const isPublic = (p: { review?: string }) => !p.review || p.review === "aprobada";

export const hasSello = (o?: Org) => !!o?.sello;
export const modulesDone = (o: Org) => Object.values(o.modules).filter(Boolean).length;
