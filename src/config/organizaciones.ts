// Registro de wallets de organizaciones habilitadas para entrar a su vista.
// Solo direcciones públicas (G...): nada personal. También se pueden sumar sin tocar el código
// con la variable de entorno TAMBO_ORG_WALLETS="rio-vivo:GABC...,manglar-vivo:GDEF...".
export const REGISTRO_ORGANIZACIONES: Record<string, string[]> = {
  "rio-vivo": [],
  "manglar-vivo": [],
  "tamboreros-del-reciclaje": [],
  "artesanas-de-usiacuri": [],
};
