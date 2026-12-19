# Reglas de privacidad de Tambó

**Principio rector:** la cadena es pública para siempre; por eso solo llega a ella
lo estrictamente necesario para verificar, y nunca datos personales.

## Qué SÍ va a la cadena (testnet de Stellar)

| Dato | Dónde | Por qué |
| --- | --- | --- |
| `org_id` (Symbol, ej. `org1`) | Contrato Sello Renova | Identificador opaco de la organización |
| Eventos `SelloCambio` (`emitido` / `revocado`) | Eventos del contrato | Historial auditable de habilitación |
| Monto y moneda del escrow | Transacciones Trustless Work | Cuánto se protegió y cuánto se liberó |
| Hash SHA-256 de la evidencia | Transacción / manageData | Prueba de que el documento existió, sin el documento |
| Hash de la transacción del donante | Cálculo del ritmo único | Recibo verificable desde el explorador |

## Qué NUNCA va a la cadena

- Nombres, cédulas, correos, teléfonos o direcciones de donantes, organizaciones o beneficiarios.
- Fotos, facturas o archivos de evidencia: solo su hash.
- Textos libres (descripciones, mensajes): se quedan fuera de la red.
- Llaves secretas de ninguna cuenta (viven en `.env.seed`, fuera del repo).

## Reglas operativas

1. **Los IDs son opacos.** Un `org_id` no traduce a una persona ni a un nombre real;
   se elige en la app y no se deriva de datos personales.
2. **Hash, no contenido.** La evidencia se sube por canales fuera de la cadena
   (WhatsApp simulado en el demo); en la red solo queda su huella SHA-256,
   que permite comprobar que el archivo no fue alterado.
3. **Verificación fuera de la cadena.** La revisión de prevención de lavado y
   donaciones la hace la fundación por fuera; la app solo emite el certificado
   con el hash como soporte.
4. **Solo testnet durante el reto.** Ningún dato real de personas se escribe en
   una red pública; las cuentas del seed son generadas por el script.
5. **Datos de prueba explícitos.** El seed (`scripts/seed`) genera identidades
   sintéticas; los montos del demo son de ejemplo.
6. **Auditoría.** Cualquiera puede revisar en
   [stellar.expert](https://stellar.expert/explorer/testnet) todo lo que la app
   escribe: esa transparencia es la promesa de Tambó.

## Base legal práctica (sentido común)

Lo que no se publica no se puede filtrar. Al minimizar lo que viaja a la cadena,
el riesgo se reduce a cero para datos personales, y queda un rastro verificable
para la transparencia que la fundación y los donantes merecen.
