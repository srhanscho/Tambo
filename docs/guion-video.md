# Guion del video de demo (2 minutos)

**Tambó · Cada aporte tiene su ritmo** — Reto Bloque Solidario, Reciclando Sonrisas + Stellar.
Duración objetivo: **2:00**. Corte ágil, pantalla dividida entre la app y el explorador.

---

## 0:00–0:15 · Gancho: el sello

**Pantalla:** placa de picó “Sello Renova” en `/fundacion`, botón *Emitir Sello en Stellar*.
**Voz:** «Antes de pedir una donación, la organización necesita el sello. La fundación lo emite
en la cadena con un clic… y ya está: *sin picó no hay escrow*.»
**Acción:** clic en emitir → evento `SelloCambio … accion: "emitido"` en stellar.expert.

## 0:15–0:40 · El aporte desde Miami

**Pantalla:** `/proyecto/[id]`, wallet conectada en testnet, monto en USDC.
**Voz:** «Un donante en Miami aporta 100 USDC al escrow multi-hito. Su dinero no va a una cuenta
personal: queda protegido hasta que los hitos se cumplan.»
**Sonido:** un **golpe de tambor** con cada aporte — la pantalla parpadea al ritmo.
**Acción:** `fund-escrow` → tx firmada → enlace a stellar.expert.

## 0:40–1:05 · La organización cumple

**Pantalla:** `/organizacion`, subida de evidencia (foto de factura simulada).
**Voz:** «La organización cumple el primer hito y sube la factura. A la cadena solo va su
huella: un hash SHA-256. Cero datos personales, cero documentos públicos.»
**Acción:** evidencia subida → aparece el hash con enlace.

## 1:05–1:30 · Compa revisa

**Pantalla:** chat de **Compa** con lenguaje costeño.
**Voz:** «Compa, nuestro asistente, revisa la evidencia: monto, fecha, coherencia con el hito.
Dictamen listo para la fundación.»
**Acción:** Compa responde “✅ facturable” y sugiere aprobar.

## 1:30–1:50 · La fundación aprueba y suena la cumbia

**Pantalla:** `/fundacion`, botones de aprobación del hito.
**Voz:** «La fundación aprueba. Los fondos del hito se liberan a la organización…»
**Sonido:** **suena la cumbia** 🎶 y se enciende la franja del tambor.
**Acción:** `approve-milestone` + `release-milestone-funds` → totales actualizados.

## 1:50–2:00 · La prueba está en la cadena

**Pantalla:** explorador de Stellar con el contrato y las transacciones.
**Voz:** «Y todo es verificable: sello, escrow, liberación. Tambó: *cada aporte tiene su ritmo*.»
**Cierre:** logo + lema + QR al repo.

---

### Notas de producción

- Grabar en testnet con el seed de `scripts/seed/index.mjs` (cuentas de prueba, sin datos reales).
- Los sonidos de tambor/cumbia salen de `src/lib/audio` (Web Audio API).
- Si el tiempo aprieta, recortar el bloque de Compa (1:05–1:30) a 10 segundos.
