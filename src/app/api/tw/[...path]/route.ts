// Proxy hacia la API de Trustless Work. Mantiene la API key en el servidor.
const BASE = process.env.TRUSTLESS_WORK_BASE_URL || "https://dev.api.trustlesswork.com";

async function forward(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const key = process.env.TRUSTLESS_WORK_API_KEY;
  if (!key) return Response.json({ error: "Falta TRUSTLESS_WORK_API_KEY" }, { status: 503 });
  const { path } = await ctx.params;
  const allowed = ["deployer", "escrow", "helper"];
  if (!allowed.includes(path[0])) return Response.json({ error: "Ruta no permitida" }, { status: 400 });
  const url = new URL(`${BASE}/${path.join("/")}`);
  new URL(req.url).searchParams.forEach((v, k) => url.searchParams.set(k, v));
  const res = await fetch(url, {
    method: req.method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "x-api-key": key },
    body: req.method === "GET" ? undefined : await req.text(),
  });
  const text = await res.text();
  return new Response(text, { status: res.status, headers: { "Content-Type": "application/json" } });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
