"use client";
import { useEffect } from "react";
import { PollarProvider, usePollar } from "@pollar/react";
import "@pollar/react/styles.css";
import { POLLAR_KEY } from "@/lib/pollar";
import { setPollarLogin, setSigner } from "@/lib/stellar/wallet";

// La configuración vive fuera del componente: Pollar reconoce su cliente por esta referencia y,
// si cambia en cada render, crea otro PollarClient que pelea por la misma sesión.
const CLIENT_CONFIG = { apiKey: POLLAR_KEY, stellarNetwork: "testnet" } as const;

/** Conecta la sesión de Pollar con la wallet que usa el resto de la app. */
export default function PollarSession() {
  return (
    <PollarProvider client={CLIENT_CONFIG}>
      <Sync />
    </PollarProvider>
  );
}

function Sync() {
  const { wallets, getClient, logout, openLoginModal, configStatus, isAuthenticated, hasWallet, createWallet } = usePollar();
  // Las wallets passkey (smart) firman por otro camino y no sirven para los XDR de Trustless Work.
  const address = wallets.find((w) => (!w.chain || w.chain === "STELLAR") && w.custody !== "smart")?.address;

  // El botón de ingreso aparece solo cuando Pollar acepta este dominio y responde su configuración.
  useEffect(() => {
    if (configStatus !== "ready") return;
    setPollarLogin(openLoginModal);
    return () => setPollarLogin(null);
  }, [configStatus, openLoginModal]);

  // Si el panel de Pollar crea las wallets "a pedido", la pedimos apenas la persona entra:
  // quien dona no tiene por qué saber qué es una wallet.
  useEffect(() => {
    if (!isAuthenticated || hasWallet) return;
    createWallet().catch((e: Error) => console.warn("Pollar no creó la wallet:", e.message));
  }, [isAuthenticated, hasWallet, createWallet]);

  useEffect(() => {
    if (!address) return;
    setSigner({
      address,
      logout,
      async sign(xdr) {
        // Sin patrocinio: Trustless Work espera la transacción original, no una envuelta en otra.
        const r = await getClient().signTx(xdr, { skipSponsorship: true });
        if (r.status === "signed") return r.signedXdr;
        throw new Error((r.status === "error" && (r.message || r.details)) || "Pollar no completó la firma.");
      },
    });
    return () => setSigner(null);
  }, [address, getClient, logout]);

  return null;
}
