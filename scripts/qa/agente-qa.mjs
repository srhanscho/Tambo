#!/usr/bin/env node
// Agente de pruebas de Tambó.
// Recorre toda la app como lo haría una persona: entra con cada vista (donante,
// organización, fundación), en celular y escritorio, visita cada ruta, sigue los
// enlaces internos que encuentra, toca cada botón y hace los flujos clave
// (aportar, crear campaña, verificar sello). Anota todo lo que falle.
//
// Uso:
//   BASE_URL=http://localhost:3000 node scripts/qa/agente-qa.mjs
//   BASE_URL=https://tambo-sand.vercel.app node scripts/qa/agente-qa.mjs
// Opcionales: SOLO=movil|escritorio, SIN_CLICS=1 (no toca botones), SOLO_FLUJOS=1 (solo flujos clave),
//             SALIDA=qa-informe, IGNORAR=regex de avisos que no cuentan como error
//
// Deja en SALIDA/ un informe.md, un informe.json y capturas de cada pantalla.
// Sale con código 1 si encontró errores graves.

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = await import("playwright")); } catch { ({ chromium } = require("playwright")); }
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const OUT = process.env.SALIDA || "qa-informe";
const CLICS = !process.env.SIN_CLICS;
mkdirSync(join(OUT, "capturas"), { recursive: true });

const ROLES = ["donante", "organizacion", "fundacion"];
const VIEWPORTS = {
  movil: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  escritorio: { viewport: { width: 1366, height: 860 } },
};

// Rutas conocidas. Las dinámicas usan los datos de ejemplo (src/lib/seed.ts).
const RUTAS = [
  "/", "/bienvenida", "/donante", "/causas", "/mapa", "/novedades", "/mi-ritmo", "/perfil",
  "/organizacion", "/organizacion/campana", "/organizacion/evidencias",
  "/fundacion", "/verificar",
  "/proyecto/danza-ambiental", "/proyecto/huertas-soledad", "/proyecto/manglar-viveros",
  "/impacto/rio-vivo", "/sello/rio-vivo", "/sello/tamboreros-del-reciclaje",
  "/recibo/d-seed-1", "/certificado/d-seed-1",
  "/ritmo/4f1c9a2e7b3d5c8e1a0f2b4d6e8c0a1b3d5f7e9c2a4b6d8e0f1a3c5e7b9d2f4a",
  "/manifest.webmanifest", "/api/status", "/api/tasa",
  // Rutas que no existen: deben responder con una pantalla amable, no romperse.
  "/proyecto/no-existe", "/sello/no-existe", "/recibo/no-existe", "/ruta-inexistente",
];

// Botones que no se tocan en el recorrido automático: abren ventanas externas,
// piden firmar con una wallet o borran datos.
// Avisos conocidos que no son fallas de la app (se pueden cambiar con IGNORAR=regex).
const IGNORAR = new RegExp(process.env.IGNORAR || "freighter-api is deprecated|ERR_TUNNEL_CONNECTION_FAILED|sdk\\.api\\.pollar\\.xyz.*(403|TUNNEL)", "i");

const NO_TOCAR = /compartir|share|conectar|wallet|freighter|firmar|cerrar sesi|salir|borrar|reiniciar|eliminar|google|correo/i;

const hallazgos = [];
const visitadas = new Set();
const cobertura = [];

function anota(h) {
  if (IGNORAR.test(h.detalle)) return;
  // Agrupa el mismo problema aunque aparezca tras distintos clics en la misma pantalla.
  h = { ...h, ruta: h.ruta.split(" › ")[0] };
  const clave = `${h.tipo}|${h.ruta}|${h.detalle}`;
  const previo = hallazgos.find((x) => x.clave === clave);
  if (previo) { previo.veces++; if (!previo.contextos.includes(h.contexto)) previo.contextos.push(h.contexto); return; }
  hallazgos.push({ ...h, clave, veces: 1, contextos: [h.contexto] });
}

const GRAVEDAD = {
  "error-js": "alta", "http-5xx": "alta", "pantalla-rota": "alta", "flujo-roto": "alta",
  "http-4xx": "media", "red-fallida": "media", "consola-error": "media", "enlace-roto": "media",
  "desborde-horizontal": "baja", "pagina-generica": "baja", "accesibilidad": "baja", "consola-aviso": "baja", "simulado": "info",
};

function vigila(page, ctx) {
  page.on("pageerror", (e) => anota({ tipo: "error-js", ruta: ctx.ruta(), contexto: ctx.nombre, detalle: `${String(e.message).slice(0, 260)} (en ${page.url().replace(BASE, "") || "/"})` }));
  page.on("console", (m) => {
    const t = m.text();
    if (/Download the React DevTools|\[HMR\]|\[Fast Refresh\]/.test(t)) return;
    if (/\/favicon\.ico$/.test(m.location().url)) return; // el navegador lo pide solo al abrir rutas que no son HTML
    if (/status of 404/.test(t) && /no-existe|inexistente/.test(ctx.ruta())) return;
    if (m.type() === "error") anota({ tipo: "consola-error", ruta: ctx.ruta(), contexto: ctx.nombre, detalle: t.slice(0, 300) });
    else if (m.type() === "warning") anota({ tipo: "consola-aviso", ruta: ctx.ruta(), contexto: ctx.nombre, detalle: t.slice(0, 200) });
  });
  page.on("response", (r) => {
    const u = r.url();
    const s = r.status();
    if (s < 400) return;
    if (s === 404 && /no-existe|inexistente/.test(u)) return; // se pidió a propósito
    const propio = u.startsWith(BASE);
    anota({ tipo: s >= 500 ? "http-5xx" : "http-4xx", ruta: ctx.ruta(), contexto: ctx.nombre, detalle: `${s} ${propio ? u.slice(BASE.length) : u}`.slice(0, 250) });
  });
  page.on("requestfailed", (r) => {
    const err = r.failure()?.errorText || "";
    if (/ERR_ABORTED/.test(err)) return; // navegaciones canceladas: normales
    anota({ tipo: "red-fallida", ruta: ctx.ruta(), contexto: ctx.nombre, detalle: `${err} ${r.url()}`.slice(0, 250) });
  });
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
}

async function revisaPantalla(page, ctx, ruta) {
  const info = await page.evaluate(() => {
    const body = document.body;
    const texto = body?.innerText || "";
    const sinNombre = [...document.querySelectorAll("button, a[href], [role=button]")]
      .filter((el) => el.offsetParent !== null)
      .filter((el) => !(el.getAttribute("aria-label") || el.textContent?.trim() || el.getAttribute("title") || el.querySelector("img[alt]:not([alt=''])")))
      .map((el) => el.outerHTML.slice(0, 120));
    const imgsSinAlt = [...document.querySelectorAll("img:not([alt])")].map((i) => i.src.slice(-60));
    const inputsSinEtiqueta = [...document.querySelectorAll("input, select, textarea")]
      .filter((i) => i.type !== "hidden" && !i.labels?.length && !i.getAttribute("aria-label") && !i.getAttribute("aria-labelledby"))
      .map((i) => i.outerHTML.slice(0, 120));
    return {
      texto: texto.slice(0, 4000),
      ancho: document.documentElement.scrollWidth,
      vista: window.innerWidth,
      h1: document.querySelectorAll("h1").length,
      titulo: document.title,
      sinNombre, imgsSinAlt, inputsSinEtiqueta,
      enlaces: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
    };
  });
  const esperadoNoExiste = /no-existe|inexistente/.test(ruta);
  if (esperadoNoExiste && /This page could not be found/i.test(info.texto))
    anota({ tipo: "pagina-generica", ruta, contexto: ctx.nombre, detalle: "La página de «no existe» es la genérica de Next.js en inglés, sin navegación para volver" });
  else if (/Application error|Unhandled Runtime Error|This page could not be found|Internal Server Error|client-side exception/i.test(info.texto))
    anota({ tipo: "pantalla-rota", ruta, contexto: ctx.nombre, detalle: info.texto.split("\n").find((l) => /error|found/i.test(l))?.slice(0, 200) || "pantalla de error" });
  if (!info.texto.trim() && !ruta.startsWith("/api") && ruta !== "/" && !ruta.endsWith(".webmanifest"))
    anota({ tipo: "pantalla-rota", ruta, contexto: ctx.nombre, detalle: "La pantalla quedó en blanco" });
  if (info.ancho > info.vista + 2)
    anota({ tipo: "desborde-horizontal", ruta, contexto: ctx.nombre, detalle: `contenido de ${info.ancho}px en pantalla de ${info.vista}px` });
  for (const s of info.sinNombre.slice(0, 3)) anota({ tipo: "accesibilidad", ruta, contexto: ctx.nombre, detalle: `Elemento táctil sin nombre: ${s}` });
  for (const s of info.imgsSinAlt.slice(0, 3)) anota({ tipo: "accesibilidad", ruta, contexto: ctx.nombre, detalle: `Imagen sin alt: ${s}` });
  for (const s of info.inputsSinEtiqueta.slice(0, 3)) anota({ tipo: "accesibilidad", ruta, contexto: ctx.nombre, detalle: `Campo sin etiqueta: ${s}` });
  if (/simulad|modo demo|demo simulado/i.test(info.texto))
    anota({ tipo: "simulado", ruta, contexto: ctx.nombre, detalle: (info.texto.split("\n").find((l) => /simulad|modo demo/i.test(l)) || "").slice(0, 200) });
  return info;
}

async function visita(page, ctx, ruta) {
  ctx.actual = ruta;
  let resp;
  try {
    resp = await page.goto(BASE + ruta, { waitUntil: "load", timeout: 30000 });
    await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {});
  } catch {
    try { resp = await page.goto(BASE + ruta, { waitUntil: "load", timeout: 30000 }); }
    catch (e2) { anota({ tipo: "pantalla-rota", ruta, contexto: ctx.nombre, detalle: `No cargó: ${e2.message.slice(0, 150)}` }); return null; }
  }
  await page.waitForTimeout(400);
  const esperadoNoExiste = /no-existe|inexistente/.test(ruta);
  const s = resp?.status() ?? 0;
  if (s >= 400 && !esperadoNoExiste) anota({ tipo: s >= 500 ? "http-5xx" : "enlace-roto", ruta, contexto: ctx.nombre, detalle: `La ruta respondió ${s}` });
  if (esperadoNoExiste && s >= 500) anota({ tipo: "http-5xx", ruta, contexto: ctx.nombre, detalle: `Una ruta inexistente responde ${s} en vez de una pantalla amable` });
  const info = await revisaPantalla(page, ctx, ruta);
  cobertura.push({ contexto: ctx.nombre, ruta, estado: s, url: page.url().replace(BASE, "") });
  const nombre = `${ctx.nombre}${ruta.replace(/[^a-z0-9]+/gi, "_")}`.slice(0, 120);
  await page.screenshot({ path: join(OUT, "capturas", `${nombre}.png`), fullPage: true }).catch(() => {});
  return info;
}

async function tocaBotones(page, ctx, ruta) {
  const total = await page.locator("button:visible").count().catch(() => 0);
  for (let i = 0; i < Math.min(total, 25); i++) {
    const b = page.locator("button:visible").nth(i);
    let etiqueta = "";
    try {
      etiqueta = ((await b.getAttribute("aria-label")) || (await b.innerText({ timeout: 1000 })) || "").trim().replace(/\s+/g, " ").slice(0, 60);
      if (NO_TOCAR.test(etiqueta) || (await b.isDisabled())) continue;
      ctx.actual = `${ruta} › clic «${etiqueta}»`;
      await b.click({ timeout: 3000 });
      await page.waitForTimeout(350);
      await revisaPantalla(page, ctx, ctx.actual);
    } catch { /* botón tapado o desaparecido tras otro clic: no es un error */ }
    if (page.url().replace(BASE, "").split("?")[0] !== ruta) {
      await page.goto(BASE + ruta, { waitUntil: "load", timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(300);
    }
  }
  ctx.actual = ruta;
}

// ---------- Flujos clave ----------

async function flujoBienvenida(page, ctx) {
  ctx.actual = "flujo: bienvenida";
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForURL("**/bienvenida", { timeout: 8000 }).catch(() => {});
  if (!page.url().includes("/bienvenida")) anota({ tipo: "flujo-roto", ruta: "/", contexto: ctx.nombre, detalle: `La primera visita no lleva a /bienvenida, quedó en ${page.url().replace(BASE, "")}` });
  for (const [rol, texto, destino] of [["donante", /donante/i, "/donante"], ["organizacion", /organizaci/i, "/organizacion"], ["fundacion", /fundaci/i, "/fundacion"]]) {
    await page.goto(BASE + "/bienvenida", { waitUntil: "load" });
    const enlace = page.getByRole("link", { name: texto }).first();
    await enlace.waitFor({ timeout: 8000 }).catch(() => {});
    if (!(await enlace.count())) { anota({ tipo: "flujo-roto", ruta: "/bienvenida", contexto: ctx.nombre, detalle: `No aparece la opción de vista ${rol}` }); continue; }
    await enlace.click();
    await page.waitForURL(`**${destino}`, { timeout: 8000 }).catch(() => anota({ tipo: "flujo-roto", ruta: "/bienvenida", contexto: ctx.nombre, detalle: `Elegir ${rol} no lleva a ${destino} (quedó en ${page.url().replace(BASE, "")})` }));
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.waitForURL(`**${destino}`, { timeout: 8000 }).catch(() => {});
    if (!page.url().endsWith(destino)) anota({ tipo: "flujo-roto", ruta: "/", contexto: ctx.nombre, detalle: `Tras elegir ${rol}, volver a / no recuerda la vista (quedó en ${page.url().replace(BASE, "")})` });
  }
}

// La vista activa cambia al visitar rutas de otra vista: antes de cada flujo se fija la que toca.
async function fijaVista(page, rol) {
  await page.goto(BASE + "/bienvenida", { waitUntil: "load" });
  await page.evaluate((r) => { localStorage.setItem("tambo-bienvenida-vista", "1"); localStorage.setItem("tambo-vista", r); }, rol);
}

async function flujoAportar(page, ctx) {
  const ruta = "/proyecto/danza-ambiental";
  await fijaVista(page, "donante");
  ctx.actual = `flujo: aportar en ${ruta}`;
  await page.goto(BASE + ruta, { waitUntil: "load" });
  const aportar = page.getByRole("button", { name: /aportar|donar/i }).first();
  await aportar.waitFor({ timeout: 10000 }).catch(() => {}); // la app pinta después de hidratar
  if (!(await aportar.count())) return anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: "No hay botón para aportar" });
  await aportar.click();
  await page.waitForTimeout(500);
  const monto = page.getByRole("button", { name: /\$|\d/ }).first();
  if (await monto.count()) await monto.click().catch(() => {});
  const confirmar = page.getByRole("button", { name: /confirmar aporte|confirmar/i }).first();
  await confirmar.waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await confirmar.count())) return anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: "No aparece el botón para confirmar el aporte" });
  await confirmar.click().catch((e) => anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: `No se pudo confirmar: ${e.message.slice(0, 120)}` }));
  await page.waitForTimeout(4000);
  const texto = await page.locator("body").innerText();
  if (/error|no se pudo|falló/i.test(texto) && !/simulad/i.test(texto))
    anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: `El aporte terminó en error: ${(texto.split("\n").find((l) => /error|no se pudo|falló/i.test(l)) || "").slice(0, 160)}` });
  await revisaPantalla(page, ctx, `${ruta} › tras aportar`);
  await page.screenshot({ path: join(OUT, "capturas", `${ctx.nombre}_flujo_aportar.png`), fullPage: true }).catch(() => {});
  // El aporte debe aparecer en Mi ritmo.
  await page.goto(BASE + "/mi-ritmo", { waitUntil: "load" });
  const recibo = page.locator('a[href^="/recibo/"], a[href^="/ritmo/"]').first();
  await recibo.waitFor({ timeout: 8000 }).catch(() => {});
  if (!(await recibo.count())) anota({ tipo: "flujo-roto", ruta: "/mi-ritmo", contexto: ctx.nombre, detalle: "Después de aportar, Mi ritmo no muestra un enlace al recibo o al ritmo" });
  else { const h = await recibo.getAttribute("href"); await visita(page, ctx, h); }
}

async function flujoCampana(page, ctx) {
  const ruta = "/organizacion/campana";
  ctx.actual = `flujo: ${ruta}`;
  await fijaVista(page, "organizacion");
  await page.goto(BASE + ruta, { waitUntil: "load" });
  const nombre = page.getByPlaceholder(/nombre del proyecto/i);
  await nombre.waitFor({ timeout: 8000 }).catch(() => {});
  if (!(await nombre.count())) return; // la campaña exige formación o wallet primero: lo registra la visita normal
  await nombre.fill("Campaña de prueba del agente");
  const crear = page.getByRole("button", { name: /crear|enviar|publicar/i }).first();
  if (await crear.isDisabled().catch(() => true)) anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: "Con los valores por defecto el botón de crear campaña queda deshabilitado (la suma de hitos no coincide con la meta)" });
}

async function flujoVerificar(page, ctx) {
  const ruta = "/verificar";
  ctx.actual = `flujo: ${ruta}`;
  await fijaVista(page, "fundacion");
  await page.goto(BASE + ruta, { waitUntil: "load" });
  await page.getByRole("textbox").first().waitFor({ timeout: 8000 }).catch(() => {});
  await page.getByRole("textbox").first().fill("Río").catch(() => {});
  await page.waitForTimeout(300);
  const org = page.getByRole("list", { name: /organizaciones/i }).getByRole("button").first();
  if (!(await org.count())) return anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: "Buscar «Río» no muestra organizaciones" });
  await org.click();
  await page.waitForTimeout(6000);
  await revisaPantalla(page, ctx, `${ruta} › verificar Río Vivo`);
  const texto = await page.locator("body").innerText();
  if (/no se pudo|error/i.test(texto)) anota({ tipo: "flujo-roto", ruta, contexto: ctx.nombre, detalle: `Verificar el sello falla: ${(texto.split("\n").find((l) => /no se pudo|error/i.test(l)) || "").slice(0, 160)}` });
}

// ---------- Recorrido ----------

async function recorre(browser, vp, rol) {
  const nombre = `${vp}-${rol}`;
  const context = await browser.newContext({ ...VIEWPORTS[vp], locale: "es-CO" });
  await context.addInitScript((r) => {
    if (!sessionStorage.getItem("qa-init")) {
      localStorage.setItem("tambo-bienvenida-vista", "1");
      localStorage.setItem("tambo-vista", r);
      sessionStorage.setItem("qa-init", "1");
    }
  }, rol);
  const page = await context.newPage();
  const ctx = { nombre, actual: "", ruta: () => ctx.actual };
  vigila(page, ctx);

  const cola = process.env.SOLO_FLUJOS ? [] : [...RUTAS];
  while (cola.length) {
    const ruta = cola.shift();
    const clave = `${nombre}|${ruta}`;
    if (visitadas.has(clave)) continue;
    visitadas.add(clave);
    const info = await visita(page, ctx, ruta);
    if (!info) continue;
    // Sigue los enlaces internos nuevos (así descubre rutas que no están en la lista).
    for (const h of info.enlaces || []) {
      if (!h || !h.startsWith("/") || h.startsWith("//")) continue;
      const limpio = h.split("#")[0].split("?")[0];
      if (limpio && !visitadas.has(`${nombre}|${limpio}`) && !cola.includes(limpio)) cola.push(limpio);
    }
    if (CLICS && !ruta.startsWith("/api") && !ruta.endsWith(".webmanifest")) await tocaBotones(page, ctx, ruta);
  }

  try { if (rol === "donante") await flujoAportar(page, ctx); } catch (e) { anota({ tipo: "flujo-roto", ruta: "aportar", contexto: nombre, detalle: e.message.slice(0, 200) }); }
  try { if (rol === "organizacion") await flujoCampana(page, ctx); } catch (e) { anota({ tipo: "flujo-roto", ruta: "campaña", contexto: nombre, detalle: e.message.slice(0, 200) }); }
  try { if (rol === "fundacion") await flujoVerificar(page, ctx); } catch (e) { anota({ tipo: "flujo-roto", ruta: "verificar", contexto: nombre, detalle: e.message.slice(0, 200) }); }
  await context.close();
}

async function primeraVisita(browser, vp) {
  const context = await browser.newContext({ ...VIEWPORTS[vp], locale: "es-CO" });
  const page = await context.newPage();
  const ctx = { nombre: `${vp}-primera-visita`, actual: "", ruta: () => ctx.actual };
  vigila(page, ctx);
  try { await flujoBienvenida(page, ctx); } catch (e) { anota({ tipo: "flujo-roto", ruta: "/bienvenida", contexto: ctx.nombre, detalle: e.message.slice(0, 200) }); }
  await context.close();
}

async function estadoServidor() {
  try {
    const r = await fetch(BASE + "/api/status");
    const j = await r.json();
    return j;
  } catch (e) { return { error: String(e) }; }
}

const inicio = Date.now();
const browser = await chromium.launch();
const vps = process.env.SOLO ? [process.env.SOLO] : Object.keys(VIEWPORTS);
for (const vp of vps) {
  await primeraVisita(browser, vp);
  for (const rol of ROLES) await recorre(browser, vp, rol);
}
await browser.close();
const status = await estadoServidor();

const orden = { alta: 0, media: 1, baja: 2, info: 3 };
const lista = hallazgos.map((h) => ({ ...h, gravedad: GRAVEDAD[h.tipo] || "media" })).sort((a, b) => orden[a.gravedad] - orden[b.gravedad] || b.veces - a.veces);
writeFileSync(join(OUT, "informe.json"), JSON.stringify({ base: BASE, status, cobertura, hallazgos: lista }, null, 2));

const cuenta = (g) => lista.filter((h) => h.gravedad === g).length;
let md = `# Informe del agente de pruebas de Tambó\n\n`;
md += `- Sitio: ${BASE}\n- Duración: ${Math.round((Date.now() - inicio) / 1000)} s\n- Pantallas visitadas: ${cobertura.length} (${new Set(cobertura.map((c) => c.ruta)).size} rutas distintas, ${vps.length} tamaños × ${ROLES.length} vistas)\n`;
md += `- Hallazgos: ${cuenta("alta")} graves, ${cuenta("media")} medios, ${cuenta("baja")} leves, ${cuenta("info")} informativos\n\n`;
md += `## Estado de las integraciones (/api/status)\n\n\`\`\`json\n${JSON.stringify(status, null, 2)}\n\`\`\`\n\n`;
for (const g of ["alta", "media", "baja", "info"]) {
  const grupo = lista.filter((h) => h.gravedad === g);
  if (!grupo.length) continue;
  md += `## Gravedad ${g}\n\n| Tipo | Dónde | Qué pasó | Veces | Contextos |\n|---|---|---|---|---|\n`;
  for (const h of grupo) md += `| ${h.tipo} | \`${h.ruta}\` | ${h.detalle.replace(/\|/g, "\\|").replace(/\n/g, " ")} | ${h.veces} | ${h.contextos.slice(0, 3).join(", ")}${h.contextos.length > 3 ? "…" : ""} |\n`;
  md += "\n";
}
writeFileSync(join(OUT, "informe.md"), md);
console.log(md);
process.exit(cuenta("alta") ? 1 : 0);
