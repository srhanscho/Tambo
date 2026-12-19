"use client";
import { useEffect } from "react";
import { PollarProvider, usePollar } from "@pollar/react";
import "@pollar/react/styles.css";
import { POLLAR_KEY } from "@/lib/pollar";
import { setPollarLogin, setSigner } from "@/lib/stellar/wallet";

/** Conecta la sesión de Pollar con la wallet que usa el resto de la app. */
export default function PollarSession() {
  return (
    <PollarProvider client={{ apiKey: POLLAR_KEY, stellarNetwork: "testnet" }}>
      <Sync />
    </PollarProvider>
  );
}

function Sync() {
  const { wallets, getClient, logout, openLoginModal, configStatus } = usePollar();
  // Las wallets passkey (smart) firman por otro camino y no sirven para los XDR de Trustless Work.
  const address = wallets.find((w) => (!w.chain || w.chain === "STELLAR") && w.custody !== "smart")?.address;

  // El botón de ingreso aparece solo cuando Pollar acepta este dominio y responde su configuración.
  useEffect(() => {
    if (configStatus !== "ready") return;
    setPollarLogin(openLoginModal);
    return () => setPollarLogin(null);
  }, [configStatus, openLoginModal]);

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
