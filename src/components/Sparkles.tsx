export const WELCOME_KEY = "tambo-bienvenida-vista";

/** Destellos coral y caribe alrededor de la mascota. */
export function Sparkles() {
  return (
    <svg width={338} height={245} className="pointer-events-none absolute" fill="#FF5A5F" aria-hidden="true">
      <path d="M31 58q14 -2 14 -18q2 16 15 18q-14 2 -15 17q-1 -14 -14 -17M275 193q13 0 13 -16q2 16 15 16q-14 3 -15 16q0 -13 -13 -16" />
      <circle cx={65} cy={191} r={6} fill="#00C7BC" />
      <circle cx={285} cy={54} r={7} fill="#00C7BC" />
    </svg>
  );
}
