import { describe, expect, it, vi } from "vitest";
import { firmar, leer } from "./token";
import { organizacionDe, rolRequerido } from "./roles";

vi.stubEnv("TAMBO_SESSION_SECRET", "clave-de-prueba-con-mas-de-treinta-y-dos-caracteres");

describe("fichas de sesión", () => {
  it("lee lo que firmó el servidor", () => {
    const f = firmar({ a: "GABC", r: "fundacion" }, 60);
    expect(leer<{ a: string; r: string }>(f)).toMatchObject({ a: "GABC", r: "fundacion" });
  });

  it("rechaza una ficha a la que le cambiaron el rol", () => {
    const f = firmar({ a: "GABC", r: "donante" }, 60);
    const [, firma] = f.split(".");
    const cuerpo = Buffer.from(JSON.stringify({ a: "GABC", r: "fundacion", exp: 9e9 })).toString("base64url");
    expect(leer(`${cuerpo}.${firma}`)).toBeNull();
  });

  it("rechaza una ficha vencida o vacía", () => {
    expect(leer(firmar({ a: "GABC" }, -1))).toBeNull();
    expect(leer("")).toBeNull();
    expect(leer("basura")).toBeNull();
  });
});

describe("roles", () => {
  it("protege solo las vistas privadas", () => {
    expect(rolRequerido("/fundacion")).toBe("fundacion");
    expect(rolRequerido("/organizacion/campana")).toBe("organizacion");
    expect(rolRequerido("/donante")).toBeNull();
    expect(rolRequerido("/fundacionx")).toBeNull();
  });

  it("reconoce wallets registradas por variable de entorno", () => {
    vi.stubEnv("TAMBO_ORG_WALLETS", "rio-vivo:GORG1, manglar-vivo:GORG2");
    expect(organizacionDe("GORG2")).toBe("manglar-vivo");
    expect(organizacionDe("GOTRA")).toBeNull();
  });
});
