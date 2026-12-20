# Cómo correr Tambó

## Requisitos

- **Node.js 20+** (`npm install` para la app).
- **Rust** con el target de contratos: `rustup target add wasm32v1-none`.
- **Stellar CLI** para compilar/desplegar el Sello Renova:
  <https://developers.stellar.org/docs/tools/cli> (verificado con la v30.1.0).

## App (Next.js)

```bash
npm install
cp .env.example .env.local   # opcional: sin API key funciona en modo demo
npm run dev
```

Abre <http://localhost:3000>. Sin `TRUSTLESS_WORK_API_KEY` la app corre en **modo demo**
(transacciones simuladas, marcadas como “demo”).

## Contrato Sello Renova

```bash
cd contracts/sello-renova
cargo test                    # pruebas: emitir, verificar, revocar, no-admin
stellar contract build         # genera el wasm en target/wasm32v1-none/release/
```

Desplegar en testnet (crea la identidad `tambo-fundacion`, la fondea con Friendbot,
despliega e inicializa):

```bash
bash scripts/deploy-sello.sh
```

El script imprime el **contract ID**; ya está guardado en `.env.example` como
`NEXT_PUBLIC_SELLO_CONTRACT_ID` y en el README. Invocar a mano:

```bash
# emitir (solo la fundación)
stellar contract invoke --id <CONTRACT_ID> --source-account tambo-fundacion \
  --network testnet -- emitir --org_id org1
# verificar (cualquiera)
stellar contract invoke --id <CONTRACT_ID> --source-account tambo-fundacion \
  --network testnet -- verificar --org_id org1
```

## Seed de cuentas testnet

```bash
node scripts/seed/index.mjs
```

Crea (o reutiliza) 3 cuentas — **fundación, organización, donante** — las fondea con
Friendbot y abre la trustline de USDC testnet. Imprime solo las **llaves públicas**;
las secretas quedan en `.env.seed` (está en `.gitignore`: **nunca se sube al repo**).
No contiene datos personales reales.

## Verificar el sello en la cadena

- Explorador: <https://stellar.expert/explorer/testnet/contract/CBYKZJYODPGFE5ADH47YTL4TDVWP64EVGHD6CN6APFPJ465VP43HZ2IO>
- O por código: `verificarSello("org1")` en `src/lib/sello.ts` (RPC de testnet).

## Agente de pruebas (recorre toda la app)

```bash
npm run qa                                          # contra http://localhost:3000 (antes: npm run build && npm start)
BASE_URL=https://tambo-sand.vercel.app npm run qa   # contra la versión publicada
```

El agente abre la app en celular y escritorio, entra con cada vista (donante, organización,
fundación), visita todas las rutas, sigue los enlaces internos que encuentra y toca cada botón.
También hace los flujos clave: elegir la vista en la bienvenida, aportar a una causa y ver el
recibo, armar una campaña y verificar un sello en el contrato.

Anota errores de JavaScript, respuestas 4xx/5xx, pantallas rotas o en blanco, contenido que se
sale de la pantalla, botones o campos sin nombre accesible, y marca lo que sigue en modo simulado.
Deja `qa-informe/informe.md` (ordenado por gravedad), `informe.json` y una captura de cada
pantalla. Sale con código 1 si hay hallazgos graves.

Opciones: `SOLO=movil|escritorio`, `SOLO_FLUJOS=1` (solo flujos, ~30 s), `SIN_CLICS=1`,
`SALIDA=carpeta`, `IGNORAR=regex` (avisos que no cuentan como error).
La primera vez instala Playwright sin tocar el package.json: `npm i --no-save playwright && npx playwright install chromium`.
