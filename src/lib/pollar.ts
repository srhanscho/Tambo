// Pollar le da al donante una wallet en Stellar al entrar con correo o Google.
// La clave publicable (pub_testnet_...) es pública por diseño. Las claves sec_ y los tokens pat_ nunca van aquí.
const raw = process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? "";

export const isPublishableKey = (k: string) => /^pub_testnet_\w+$/.test(k);

/** Vacía si falta la clave o no es una clave publicable de testnet: la app sigue con Varial y el modo demo. */
export const POLLAR_KEY = isPublishableKey(raw) ? raw : "";
