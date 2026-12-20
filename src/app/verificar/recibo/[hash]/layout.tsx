import { Suspense } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="text-label2">Cargando…</p>}>{children}</Suspense>;
}
