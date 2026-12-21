# Arquitectura de Tambó

**Lema:** *Cada aporte tiene su ritmo.* Todo corre en **Stellar testnet**; ningún dato personal llega a la cadena (solo IDs y hashes).

## Actores

| Actor | Rol | En la cadena |
| --- | --- | --- |
| **Fundación** (Reciclando Sonrisas) | Emite/revoca el Sello Renova, aprueba hitos y libera fondos | Cuenta G… admin del contrato Soroban |
| **Organización** | Recibe el sello, publica la campaña, sube evidencia | Cuenta G… + hash SHA-256 de la evidencia |
| **Donante** | Fondea el escrow en USDC de testnet | Cuenta G… (o wallet Varial/Freighter) |
| **Compa** | Asistente que arma hitos y revisa evidencia | Fuera de la cadena (reglas en `src/lib/compa.ts`) |

## Flujo Sello → campaña → escrow → evidencia → aprobación → liberación

```mermaid
flowchart TD
    A[Fundación verifica a la org por fuera] --> B[Contrato Sello Renova: emitir org_id]
    B --> C{verificar org_id}
    C -->|false| D[No hay escrow: sin picó no hay escrow]
    C -->|true| E[Organización publica la campaña con hitos]
    E --> F[Escrow multi-release de Trustless Work en USDC testnet]
    F --> G[Donante fondea el escrow: suena un golpe de tambor]
    G --> H[Organización cumple un hito y sube evidencia]
    H --> I[Solo el hash SHA-256 de la evidencia va a la cadena]
    I --> J[Compa revisa la evidencia y propone dictamen]
    J --> K[Fundación aprueba el hito en el escrow]
    K --> L[Release de los fondos del hito al saldo de la org]
    L --> M[Eventos visibles en stellar.expert]
    K -->|rechazo| H
    B -->|revocar| N[La org pierde el sello y sus campañas se detienen]
```

## Dónde vive cada pieza

- **Sello Renova** — contrato Soroban en `contracts/sello-renova`:
  `CC4BCIDWHJRKJD3NQWJIEIW6LLZRTKRGAT3FXV33DM2ZITUDJPBHPJN5` (testnet).
  `initialize(admin)`, `emitir(org_id)`, `revocar(org_id)`, `verificar(org_id) -> bool`.
  Emitir/revocar exige `admin.require_auth()` (solo la fundación) y publica el evento `SelloCambio`.
- **Escrow multi-hito** — API de Trustless Work vía proxy `/api/tw` (la API key nunca llega al navegador);
  en modo demo las transacciones se simulan localmente (`src/lib/escrow.ts`).
- **Evidencia** — se sube fuera de la cadena; en el repo solo queda su huella SHA-256.
- **Pagos** — USDC de testnet (trustline en `scripts/seed`); la app funciona en modo demo sin wallet.

## Decisiones de diseño

1. **El sello es un contrato, no un `manageData`.** Permite `verificar()` como lectura programática,
   eventos indexables por el explorador y una historia de emisión/revocación auditable.
2. **`org_id` es un `Symbol`** (ej. `org1`), jamás un nombre, cédula o correo.
3. **Storage persistente por organización** (`DataKey::Sello(org_id)`) para no depender de un mapa creciente
   en storage de instancia.
4. **Testnet primero.** El contrato se redespliega con `scripts/deploy-sello.sh` cuando cambia la lógica.
