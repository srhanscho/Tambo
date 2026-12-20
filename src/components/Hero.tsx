/** Banda ancha de los mockups de escritorio: texto sobre Noche y la ilustración del Pumarejo a la derecha. */
export function Hero({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative isolate overflow-hidden rounded-3xl bg-noche text-crema ${className}`}>
      <div className="art-hero absolute inset-y-0 right-0 -z-10 w-[72%]" aria-hidden="true">
        <div className="absolute inset-0 bg-linear-to-r from-noche via-noche/60 via-20% to-transparent to-50%" />
      </div>
      <div className="flex h-full max-w-[44%] flex-col items-start justify-center gap-4 p-10">{children}</div>
    </section>
  );
}
