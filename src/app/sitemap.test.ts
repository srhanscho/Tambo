import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import robots from "./robots";
import sitemap, { PUBLICAS } from "./sitemap";

const bloqueadas = [robots().rules].flat().flatMap((r) => r.disallow ?? []);

describe("sitemap", () => {
  it("empieza por la landing, con la prioridad más alta", () => {
    const [primera, ...resto] = sitemap();
    expect(new URL(primera.url).pathname).toBe("/");
    for (const r of resto) expect(r.priority).toBeLessThan(primera.priority!);
  });
  it("cada ruta listada existe en la app", () => {
    for (const ruta of PUBLICAS.filter((r) => r !== "/")) {
      expect(existsSync(join(process.cwd(), "src/app", ruta, "page.tsx")), ruta).toBe(true);
    }
    expect(existsSync(join(process.cwd(), "public/landing/index.html"))).toBe(true);
  });
  it("no lista nada que robots.txt bloquee", () => {
    for (const ruta of PUBLICAS) expect(bloqueadas.some((b) => ruta.startsWith(b)), ruta).toBe(false);
  });
});
