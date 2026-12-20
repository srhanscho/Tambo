import { connection } from "next/server";

export async function GET() {
  // Sin esto la respuesta queda fija al compilar y no refleja la clave que tenga el servidor.
  await connection();
  return Response.json({ trustless: !!process.env.TRUSTLESS_WORK_API_KEY });
}
