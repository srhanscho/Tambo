// Íconos de línea de los mockups de Tambó (24x24, trazo 2).
const PATHS = {
  home: "M3 10 12 3 21 10V21H15V14H9V21H3Z",
  compass: "M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12 M16 8 13.5 13.5 8 16 10.5 10.5Z",
  beat: "M3 10V14M7 6V18M12 2V22M17 7V17M21 10V14",
  user: "M16 7A4 4 0 1 1 8 7 4 4 0 1 1 16 7M4 21V19Q4 14 12 14T20 19V21Z",
  bell: "M4 17Q6 15 6 10A6 6 0 0 1 18 10Q18 15 20 17ZM10 20Q12 23 14 20M12 2V4",
  right: "M9 5 16 12 9 19",
  back: "M15 5 8 12 15 19",
  arrow: "M4 12H20M13 5 20 12 13 19",
  check: "M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M7 12 11 16 17 9",
  lock: "M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17",
  clock: "M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M12 6V12L16 14",
  seal: "M12 2 21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12 11 15 16 9",
  close: "M6 6 18 18M6 18 18 6",
  share: "M12 15V2M8 6 12 2 16 6M7 10H4V22H20V10H17",
  pin: "M12 22Q4 14 4 10A8 8 0 0 1 20 10Q20 14 12 22M15 10A3 3 0 1 1 9 10 3 3 0 1 1 15 10",
  file: "M5 2H14L19 7V22H5ZM9 11H15M9 15H15M14 2V7H19",
  out: "M14 3H21V10M21 3 11 13M10 5H4V20H19V14",
  music: "M9 17V5L21 2V14M9 17A3 3 0 1 1 3 17 3 3 0 1 1 9 17M21 14A3 3 0 1 1 15 14 3 3 0 1 1 21 14",
  refresh: "M20 10A8 8 0 1 0 19 17M20 4V10H14",
  heart: "M12 21 3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z",
  leaf: "M4 20 15 9M6 17Q0 5 21 3Q20 23 6 17Z",
  play: "M7 4 20 12 7 20Z",
  wallet: "M3 7H19V20H3ZM3 7 15 3V7M15 13H17",
  camera: "M3 8H7L9 5H15L17 8H21V19H3ZM15 13A3 3 0 1 1 9 13 3 3 0 1 1 15 13",
  phone: "M7 2H17V22H7ZM11 18H13",
  monitor: "M3 4H21V16H3ZM8 20H16M12 16V20",
  clip: "M21 11 12 20A5 5 0 0 1 5 13L14 4A3.5 3.5 0 0 1 19 9L10 18A2 2 0 0 1 7 15L15 7",
  chat: "M4 4H20V16H9L4 20Z",
  alert: "M12 3 22 20H2ZM12 10V14M12 17V17.5",
  flask: "M9 3H15M10 3V9L4 20H20L14 9V3",
  tick: "M5 12 10 17 19 7",
  circle: "M20 12A8 8 0 1 1 4 12 8 8 0 1 1 20 12",
  sun: "M16 12A4 4 0 1 1 8 12 4 4 0 1 1 16 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5 6.5 6.5M17.5 17.5 19 19M5 19 6.5 17.5M17.5 6.5 19 5",
  moon: "M20 14A8 8 0 1 1 10 4 6.5 6.5 0 0 0 20 14Z",
  layers: "M12 3 22 8 12 13 2 8ZM2 13 12 18 22 13",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 21, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Botón circular blanco de 44 px de los mockups. */
export function CircleButton({ icon, label, onClick, dark = false }: { icon: IconName; label: string; onClick?: () => void; dark?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full shadow-[0_6px_20px_#1813370c] transition active:scale-95 ${dark ? "bg-noche text-mango" : "bg-white text-noche"}`}
    >
      <Icon name={icon} />
    </button>
  );
}

export function Pill({ icon, children, tone = "caribe" }: { icon?: IconName; children: React.ReactNode; tone?: "caribe" | "mango" | "coral" }) {
  const bg = { caribe: "bg-caribe/20", mango: "bg-mango/30", coral: "bg-coral/20" }[tone];
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-3xl px-3 py-[5px] text-sm leading-5 font-bold ${bg}`}>
      {icon && <Icon name={icon} size={17} />}
      {children}
    </span>
  );
}
