"use client";
import { useState } from "react";
import type { Project } from "@/lib/types";
import { db } from "@/lib/store";
import { sha256File } from "@/lib/hash";
import { reviewEvidence } from "@/lib/compa";
import { submitEvidence } from "@/lib/escrow";
import { cop } from "@/lib/format";
import { Icon, type IconName } from "@/components/Icon";

type Msg = { from: "org" | "bot"; text: string; icon?: IconName };

/**
 * Sube la evidencia de un hito. En la cadena solo queda el hash SHA-256 del archivo,
 * nunca la foto (que puede tener datos personales).
 * Modo "whatsapp" simula que el líder la manda por chat y el bot la registra.
 */
export function EvidenceUploader({ project, idx }: { project: Project; idx: number }) {
  const m = project.milestones[idx];
  const [via, setVia] = useState<"web" | "whatsapp">("whatsapp");
  const [amount, setAmount] = useState(m.amountCop);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<Msg[]>([]);
  const [err, setErr] = useState("");

  if (m.status !== "pendiente") return null;

  async function send() {
    if (!file) return;
    setBusy(true);
    setErr("");
    const push = (x: Msg) => setChat((c) => [...c, x]);
    try {
      if (via === "whatsapp") {
        push({ from: "org", icon: "camera", text: `${file.name} · Factura etapa ${idx + 1} por ${cop(amount)}` });
        await new Promise((r) => setTimeout(r, 600));
        push({ from: "bot", text: "Recibido, mi llave. Calculando la huella del archivo…" });
      }
      const sha = await sha256File(file);
      const compa = reviewEvidence({
        fileName: file.name,
        fileType: file.type,
        sizeBytes: file.size,
        sha256: sha,
        declaredAmount: amount,
        milestone: m,
        milestoneIndex: idx,
        project,
      });
      const r = await submitEvidence(project, idx, `sha256:${sha}`);
      const milestones = project.milestones.map((x, i) =>
        i === idx
          ? {
              ...x,
              status: "en_revision" as const,
              rejectedSha: undefined,
              evidence: {
                fileName: file.name,
                sha256: sha,
                via,
                declaredAmount: amount,
                txHash: r.txHash,
                at: new Date().toISOString(),
                compa,
              },
            }
          : x,
      );
      db.upsertProject({ ...project, milestones });
      if (via === "whatsapp") {
        push({ from: "bot", icon: r.simulated ? "flask" : "seal", text: `${r.simulated ? "Prueba, sin enviar a Stellar. Huella" : "Huella guardada en Stellar"}: ${sha.slice(0, 10)}… La fundación ya la puede revisar.` });
        push({ from: "bot", icon: "chat", text: `Compa dice: ${compa.message}` });
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-3 rounded-2xl border-2 border-dashed border-noche/20 p-3">
      <div className="flex gap-1 text-sm">
        {(["whatsapp", "web"] as const).map((v) => (
          <button key={v} onClick={() => setVia(v)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold ${via === v ? "bg-noche text-crema" : "bg-noche/5"}`}>
            <Icon name={v === "whatsapp" ? "phone" : "monitor"} size={15} />
            {v === "whatsapp" ? "Por WhatsApp" : "En la web"}
          </button>
        ))}
      </div>
      {via === "whatsapp" && chat.length > 0 && (
        <div className="space-y-2 rounded-2xl bg-[#ECE5DD] p-3 text-sm">
          {chat.map((c, i) => (
            <p key={i} className={`max-w-[85%] rounded-xl px-3 py-1.5 shadow-sm ${c.from === "org" ? "ml-auto bg-[#DCF8C6]" : "bg-white"} text-[#111]`}>
              {c.icon && <Icon name={c.icon} size={14} className="mr-1 inline align-[-2px]" />}
              {c.text}
            </p>
          ))}
        </div>
      )}
      <div className="grid gap-2">
        <input className="input text-sm" aria-label="Foto o PDF de la factura" type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <input className="input text-sm" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} title="Monto de la factura" aria-label="Monto de la factura en COP" />
        <button className="btn-primary text-sm" disabled={!file || busy} onClick={send}>
          {busy ? "Enviando…" : "Enviar soporte"}
        </button>
      </div>
      <p className="text-xs text-noche/50">Solo la huella (hash) del archivo va a la cadena. La foto se queda con la fundación.</p>
      {err && <p className="text-sm text-coral">{err}</p>}
    </div>
  );
}
