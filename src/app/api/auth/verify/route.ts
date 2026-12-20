import { cookies } from "next/headers";
import { Keypair, Transaction, TransactionBuilder } from "@stellar/stellar-sdk";
import { STELLAR } from "@/lib/stellar/config";
import { firmar, leer } from "@/lib/auth/token";
import { COOKIE_SESION, DURACION_SESION, rolDe } from "@/lib/auth/roles";

// Paso 2 del ingreso: comprobamos la firma del desafío y el servidor decide el rol.
export async function POST(req: Request) {
  const { signedXdr, ticket } = (await req.json().catch(() => ({}))) as { signedXdr?: string; ticket?: string };
  const t = leer<{ h: string; a: string }>(ticket);
  if (!t || !signedXdr) return Response.json({ error: "El desafío venció. Vuelve a intentarlo." }, { status: 401 });

  let tx: Transaction;
  try {
    tx = TransactionBuilder.fromXDR(signedXdr, STELLAR.passphrase) as Transaction;
  } catch {
    return Response.json({ error: "La firma no tiene un formato válido." }, { status: 400 });
  }
  const hash = Buffer.from(tx.hash());
  if (hash.toString("hex") !== t.h || tx.source !== t.a) {
    return Response.json({ error: "La firma no corresponde al desafío." }, { status: 401 });
  }
  const key = Keypair.fromPublicKey(t.a);
  const pista = Buffer.from(key.signatureHint());
  const firmada = tx.signatures.some((s) => Buffer.from(s.hint.toBytes()).equals(pista) && key.verify(hash, Buffer.from(s.signature.toBytes())));
  if (!firmada) return Response.json({ error: "La wallet no firmó el desafío." }, { status: 401 });

  const sesion = await rolDe(t.a);
  (await cookies()).set(COOKIE_SESION, firmar(sesion, DURACION_SESION), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION,
  });
  return Response.json({ address: sesion.a, role: sesion.r, org: sesion.o ?? null });
}
