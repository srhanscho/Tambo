"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Código QR en SVG, generado en el navegador. Tinta noche fija para que se lea también en PDF y en modo oscuro. */
export function QR({ texto, size = 112, className = "" }: { texto: string; size?: number; className?: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let vivo = true;
    QRCode.toString(texto, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#181337", light: "#ffffff" } }).then((s) => vivo && setSvg(s));
    return () => {
      vivo = false;
    };
  }, [texto]);
  return (
    <div
      role="img"
      aria-label="Código QR para verificar este recibo"
      className={`rounded-xl bg-[#fff] p-2 [&_svg]:h-full [&_svg]:w-full ${className}`}
      style={{ width: size, height: size }}
      // El SVG lo arma la librería qrcode a partir de una URL nuestra; no lleva texto de terceros.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
