import { randomBytes } from "node:crypto";
import { Account, Operation, StrKey, TransactionBuilder } from "@stellar/stellar-sdk";
import { STELLAR } from "@/lib/stellar/config";
import { firmar } from "@/lib/auth/token";

// Paso 1 del ingreso: el servidor arma una transacción de desafío que la wallet firma para demostrar
// que es suya. Nunca se envía a la red, así que no cuesta nada ni mueve fondos.
export async function POST(req: Request) {
  const { address } = (await req.json().catch(() => ({}))) as { address?: string };
  if (!address || !StrKey.isValidEd25519PublicKey(address)) {
    return Response.json({ error: "Dirección de Stellar no válida." }, { status: 400 });
  }
  const tx = new TransactionBuilder(new Account(address, "-1"), { fee: "100", networkPassphrase: STELLAR.passphrase })
    .addOperation(Operation.manageData({ name: "tambo ingreso", value: randomBytes(48).toString("base64") }))
    .setTimeout(300)
    .build();
  const hash = Buffer.from(tx.hash()).toString("hex");
  return Response.json({ xdr: tx.toXDR(), ticket: firmar({ h: hash, a: address }, 300) });
}
