export const STELLAR = {
  network: "TESTNET",
  passphrase: "Test SDF Network ; September 2015",
  horizon: "https://horizon-testnet.stellar.org",
  rpc: process.env.NEXT_PUBLIC_SOROBAN_RPC || "https://soroban-testnet.stellar.org",
  // Contrato Soroban del Sello Renova (contracts/sello-renova). Vacío = solo modo demo.
  selloContract: process.env.NEXT_PUBLIC_SELLO_CONTRACT_ID ?? "CC4BCIDWHJRKJD3NQWJIEIW6LLZRTKRGAT3FXV33DM2ZITUDJPBHPJN5",
  // USDC de prueba (contrato SAC en testnet). Verificar en docs.trustlesswork.com si cambia.
  usdcContract: process.env.NEXT_PUBLIC_USDC_CONTRACT || "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
  usdcIssuer: process.env.NEXT_PUBLIC_USDC_ISSUER || "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  // Cuenta de Reciclando Sonrisas que emite sellos y aprueba hitos. Si no se define, se usa la wallet conectada.
  foundation: process.env.NEXT_PUBLIC_FOUNDATION_ADDRESS || "",
} as const;
