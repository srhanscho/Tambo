# Acceso y verificación en Tambó

Este documento explica cómo Tambó separa las vistas y cómo cualquiera comprueba un aporte, sin datos personales.

## Ingreso con firma de wallet

1. La persona conecta su wallet en `/entrar`: con Pollar (correo o Google, que crea la wallet) o con la extensión Varial.
2. El navegador pide un desafío a `POST /api/auth/challenge`. El servidor arma una transacción de Stellar que **no se envía a la red**: su cuenta origen es la wallet, lleva una operación `manageData` "tambo ingreso" con un valor aleatorio y vence en 5 minutos.
3. La wallet firma esa transacción. El navegador la manda a `POST /api/auth/verify` junto con un ticket firmado por el servidor.
4. El servidor revisa el ticket, el hash, la cuenta origen y la firma. Si todo cuadra, decide el rol y entrega una cookie `tambo_sesion` HttpOnly, firmada con HMAC y válida por 8 horas.

## Roles

| Rol | Cómo se obtiene | Qué abre |
| --- | --- | --- |
| Donante | Cualquier wallet, o ninguna | Causas, aportes, recibos, mapa |
| Organización | Wallet en `TAMBO_ORG_WALLETS` (`slug:G...`) | `/organizacion` de esa organización |
| Fundación | Admin del contrato del Sello o `TAMBO_FOUNDATION_ADDRESSES` | `/fundacion` |

`src/proxy.ts` revisa la cookie en el servidor antes de mostrar `/organizacion` y `/fundacion`. Sin el rol, redirige a `/entrar`.

## Verificar un recibo

- Cada recibo lleva un QR hacia `/verificar/recibo/<hash>`.
- Esa página consulta `GET /transactions/<hash>` en Horizon testnet y muestra si la transacción existe, si salió bien, la fecha y el ledger.
- También se puede pegar el hash o cualquier enlace que lo contenga en `/verificar`.
- Los aportes de prueba (modo demo) se marcan como tales: no viajan a Stellar.

## Variables

- `TAMBO_SESSION_SECRET`: clave de al menos 32 caracteres para firmar sesiones. Si falta, se deriva de `TRUSTLESS_WORK_API_KEY`.
- `TAMBO_ORG_WALLETS`: pares `slug:G...` separados por comas.
- `TAMBO_FOUNDATION_ADDRESSES`: wallets de la fundación además del admin del contrato.

Nunca se guardan llaves secretas (`S...`) ni datos personales.
