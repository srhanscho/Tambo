// Service worker de Tambó: guarda la interfaz para abrirla sin señal.
// Nunca guarda llamadas a /api ni a Stellar: el dinero siempre se consulta en vivo.
const CACHE = "tambo-v5";
const SHELL = ["/app", "/bienvenida", "/donante", "/causas", "/mi-ritmo", "/perfil", "/logo.svg", "/hero-pumarejo.jpg", "/mascota/duerme.png", "/sin-conexion.html", "/iconos/tambora.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api")) return;
  // Las peticiones internas de navegación de Next (RSC) y los chunks con hash van directo a la red:
  // si se sirvieran de un caché viejo, volver atrás podía dejar la pantalla cargando para siempre.
  if (e.request.headers.get("RSC") || url.searchParams.has("_rsc") || url.pathname.startsWith("/_next/")) return;
  // Red primero; si no hay señal, lo último guardado.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(e.request);
        if (hit) return hit;
        // Solo una navegación recibe la página sin conexión: una imagen que falta no puede responder con HTML.
        return (e.request.mode === "navigate" && (await caches.match("/sin-conexion.html"))) || Response.error();
      }),
  );
});
