"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Código QR en SVG, generado en el navegador: no se envía el enlace a ningún servicio externo. */
export function CodigoQR({ texto, size = 112, label }: { texto: string; size?: number; label: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let vivo = true;
    QRCode.toString(texto, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#181337", light: "#00000000" } })
      .then((s) => vivo && setSvg(s))
      .catch(() => vivo && setSvg(""));
    return () => {
      vivo = false;
    };
  }, [texto]);
  return <div role="img" aria-label={label} style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
