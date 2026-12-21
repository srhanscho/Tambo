import { Suspense } from "react";

// useSearchParams necesita un límite de Suspense para que la página se pueda prerenderizar.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="text-label2">Buscando causas…</p>}>{children}</Suspense>;
}
