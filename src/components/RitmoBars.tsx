/**
 * El ritmo único dibujado como barras: cada barra sale de un carácter del hash.
 * mode "tri": tres tramos Caribe, Mango y Coral. mode "acento": Caribe con golpes Coral.
 */
export function RitmoBars({ hash, count = 36, height = 76, mode = "tri", seed = 0 }: { hash: string; count?: number; height?: number; mode?: "tri" | "acento"; seed?: number }) {
  const hex = (hash || "").replace(/[^0-9a-f]/gi, "").padEnd(64, "0");
  const tri = ["bg-caribe", "bg-mango", "bg-coral"];
  return (
    <div className="flex items-center justify-between" style={{ height }} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const v = parseInt(hex[(i + seed) % hex.length], 16);
        const color = mode === "tri" ? tri[Math.floor((i * 3) / count)] : i % 6 === 0 ? "bg-coral" : "bg-caribe";
        return <i key={i} className={`block w-[5px] rounded-[5px] ${color}`} style={{ height: `${12 + v * 5}%` }} />;
      })}
    </div>
  );
}
