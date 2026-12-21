# 🥁 Tambó · Cada peso donado suena

> ## 🌐 Demo en vivo: [tambo-sand.vercel.app](https://tambo-sand.vercel.app)
>
> **App: [tambo-sand.vercel.app/app](https://tambo-sand.vercel.app/app)**

| Para ver | Enlace |
| --- | --- |
| Causas que reciben aportes | <https://tambo-sand.vercel.app/causas> |
| Mapa del Atlántico, un tambor por organización | <https://tambo-sand.vercel.app/mapa> |
| Verificar un Sello o un recibo en Stellar | <https://tambo-sand.vercel.app/verificar> |
| Contrato del Sello Renova en testnet | [stellar.expert](https://stellar.expert/explorer/testnet/contract/CC4BCIDWHJRKJD3NQWJIEIW6LLZRTKRGAT3FXV33DM2ZITUDJPBHPJN5) |

No hace falta instalar nada ni tener wallet para recorrer las causas, el mapa y la verificación.

Reto **Bloque Solidario** con **Reciclando Sonrisas** (programa Renova) · QuillaBlocks · Barranquilla, 19 de diciembre de 2026.

Tambó lleva a una organización comunitaria del Atlántico desde su fortalecimiento hasta recibir fondos, con cada donación protegida en un **escrow multi-hito sobre Stellar (Trustless Work)**. Y lo hace con identidad caribe: **la transparencia se escucha**.

- Cada proyecto es un **tambor** que se llena con lo que entra al escrow. Cada donación suena como un golpe.
- Cuando la fundación aprueba la evidencia de un hito se liberan los fondos, se enciende una franja del tambor y suena una **cumbia o un mapalé**. Con los 3 hitos suena **la canción del proyecto**.
- El donante recibe un **ritmo único** generado con el hash de su transacción: un recibo que se comparte y que cualquiera puede regenerar desde el explorador.
- El **Sello Renova** se emite en la cadena con estilo de **picó** barranquillero. **Sin picó no hay escrow.**
- **Compa**, un asistente que habla costeño, arma los hitos de la campaña y revisa la evidencia.
- La evidencia puede llegar **por WhatsApp** (simulado en el demo): en la cadena solo queda su huella SHA-256.
- **Mapa del Atlántico** con un tambor por organización. Las más activas suenan más fuerte.
- **Ñapa**: el donante puede sumar un aporte al fondo común de Renova.

## Recorrido del reto → dónde está en la app

| Paso del reto | En Tambó |
| --- | --- |
| 1. Fortalecimiento | `/organizacion`: los 3 módulos de Renova |
| 2. Habilitación | `/fundacion`: “Emitir Sello en Stellar” (entrada `manageData` firmada por la fundación) y `/sello/[slug]` para verificarlo |
| 3. Campaña | `/organizacion`: meta, hitos ($500.000 + $250.000 + $250.000) y Compa. Publicar crea el escrow multi-release |
| 4. Donación protegida | `/proyecto/[id]`: `fund-escrow` en USDC de testnet. Evidencia → `change-milestone-status`. Fundación → `approve-milestone` + `release-milestone-funds` |
| 5. Transparencia | Tambor, totales (entró / liberado / en escrow), hashes con enlace a stellar.expert, ritmo único y certificado |

## Acceso, verificación y experiencia

- **Ingreso con firma de wallet** (`/entrar`): el servidor arma un desafío, la wallet lo firma (Pollar o Varial) y recibe una cookie de sesión firmada (HttpOnly, 8 h). Nada viaja a la red ni cuesta.
- **Vistas protegidas en el servidor** (`src/proxy.ts`): `/organizacion` exige una wallet registrada en `TAMBO_ORG_WALLETS` y `/fundacion` la wallet administradora del contrato del Sello o `TAMBO_FOUNDATION_ADDRESSES`.
- **Recibo verificable** (`/recibo/[id]`): monto en pesos tal como lo eligió la persona, tasa usada, ritmo único y un QR que abre `/verificar/recibo/[hash]`, que consulta la transacción en Horizon testnet. También se verifica pegando el hash en `/verificar`.
- **Mapa real** (`/mapa`): Leaflet con teselas de OpenStreetMap, limitado al Atlántico con el contorno del DANE 2018; cada organización es un tambor ilustrado que suena.
- **Modo oscuro**: Sistema, Claro u Oscuro en Perfil. Se aplica antes de pintar para evitar el destello.
- Detalle del flujo de ingreso, roles y verificación: [docs/acceso-y-verificacion.md](docs/acceso-y-verificacion.md).
- **Sin emojis**: iconos de línea propios y catorce iconos ilustrados del Caribe, siete de ellos del grupo de millo ([docs/iconos.md](docs/iconos.md)).

## Rutas principales

| Ruta | Qué muestra |
| --- | --- |
| `/` | Landing de presentación (página estática en `public/landing`, servida con un `rewrite` de `next.config.ts`) |
| `/app` | Entrada de la app: abre la última vista usada o `/bienvenida` la primera vez |
| `/donante`, `/causas`, `/mapa`, `/mi-ritmo` | Vista del donante, pública |
| `/verificar`, `/verificar/recibo/[hash]` | Comprobar un Sello o un recibo en Stellar, sin wallet |
| `/organizacion`, `/fundacion` | Vistas protegidas: piden firmar con una wallet autorizada |

La landing y la app comparten dominio pero no código: un enlace de la app hacia `/` necesita una carga completa.

## Sello Renova en la cadena (Soroban)

Contrato desplegado en **testnet**: `CC4BCIDWHJRKJD3NQWJIEIW6LLZRTKRGAT3FXV33DM2ZITUDJPBHPJN5` ([explorador](https://stellar.expert/explorer/testnet/contract/CC4BCIDWHJRKJD3NQWJIEIW6LLZRTKRGAT3FXV33DM2ZITUDJPBHPJN5))

- Administra la cuenta de la fundación en testnet `GBPMX6HCCTSDVN3SC4IHFEESOF3GWUNH2MPK42L5M7LPEDPQQ6NWTY6Q`. Usa el mismo código (wasm `26df1d5c…b50a`) que el primer despliegue, `CBYKZJ…HZ2IO`. Ya emitió los sellos `rio_vivo` y `manglar_vivo`.
- Funciones: `initialize(admin)`, `emitir(org_id)`, `revocar(org_id)` y `verificar(org_id) -> bool`. Solo la fundación puede emitir o revocar (`admin.require_auth()`).
- Cada emisión o revocación publica un evento `SelloCambio` visible en el explorador.
- Compilar y redesplegar: `bash scripts/deploy-sello.sh`. Pruebas: `cargo test` dentro de `contracts/sello-renova`.

## Reglas que cumplimos

- **Ningún dato personal en la cadena.** Las donaciones guardan monto y hash. La evidencia sube solo su SHA-256. El sello guarda un hash de la organización.
- La verificación de donantes (prevención de lavado) la hace la fundación por fuera; la app emite el certificado con el hash como soporte.
- **Todo en testnet de Stellar.**

## Cómo correrlo

```bash
npm install
cp .env.example .env.local   # opcional: sin API key funciona en modo demo
npm run dev
```

- **Modo demo** (sin wallet o sin `TRUSTLESS_WORK_API_KEY`): todo el recorrido funciona con transacciones simuladas, marcadas como “demo”.
- **Modo testnet**: instala [Varial](https://varialwallet.com) (antes Freighter) en Testnet, consigue XLM con Friendbot y USDC de prueba, pon la API key de Trustless Work en `.env.local` y conecta la wallet.

### Datos de prueba (seed)

```bash
node scripts/seed/index.mjs   # 3 cuentas testnet fondeadas con Friendbot + trustline USDC
```

Las llaves secretas quedan en `.env.seed` (gitignored); el script imprime solo las públicas.

### Documentación

- [`docs/arquitectura.md`](docs/arquitectura.md) — flujo Sello → campaña → escrow → evidencia → liberación (diagrama).
- [`docs/como-correr.md`](docs/como-correr.md) — instalar, compilar y desplegar el contrato.
- [`docs/reglas-privacidad.md`](docs/reglas-privacidad.md) — qué sí y qué no va a la cadena.
- [`docs/guion-video.md`](docs/guion-video.md) — guion del demo de 2 minutos.
- [`docs/iconos.md`](docs/iconos.md) — iconos ilustrados, dónde se usan y cómo agregar uno.

## Estructura (para repartir el trabajo)

```
contracts/sello-renova/      contrato Soroban del Sello Renova (Rust) + pruebas con cargo test
scripts/seed/                cuentas de testnet para el demo (sin datos reales)
scripts/deploy-sello.sh      compila y despliega el contrato en testnet
docs/                        arquitectura, cómo correr, privacidad y guion del video
src/lib/sello.ts             consulta del sello en la cadena (RPC de testnet)
src/config/brand.ts         nombre, lema y colores (cambiar el nombre = tocar solo este archivo)
src/lib/audio/              sintetizador de tambores (Web Audio) y ritmo desde el hash
src/lib/stellar/            wallet (Varial/Freighter), Sello Renova (manageData + verificación)
src/lib/trustless/client.ts llamadas a la API de Trustless Work (vía /api/tw para esconder la API key)
src/lib/escrow.ts           acciones del escrow con modo demo de respaldo
src/lib/compa.ts            reglas del asistente Compa
src/lib/store.ts, seed.ts   estado local del demo y datos de ejemplo
src/components/             Tambor SVG, placa de picó, partitura de ritmo, subida de evidencia
src/app/                    páginas: /app, /proyecto, /ritmo, /organizacion, /fundacion, /sello, /certificado, /mapa
```

## Stack

Next.js 16 · Tailwind 4 · Stellar SDK · Freighter/Varial API · Trustless Work (escrow multi-release) · Web Audio API.
