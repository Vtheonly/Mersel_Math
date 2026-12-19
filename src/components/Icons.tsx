import type { LearningModule } from "../types/platform";

export function DivisionMarkIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="6.2" r="2.2" fill="#f4b93b" />
      <rect
        x="4"
        y="10.6"
        width="16"
        height="2.8"
        rx="1.4"
        fill="currentColor"
      />
      <circle cx="12" cy="17.8" r="2.2" fill="#f4b93b" />
    </svg>
  );
}

export function LongDivisionHouseIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 5V17.5C9 18.9 7.8 20 6.5 20M9 5H20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="11.5" r="1.4" fill="#f4b93b" />
      <rect
        x="11.5"
        y="14.5"
        width="7"
        height="1.9"
        rx="0.95"
        fill="currentColor"
      />
      <circle cx="15" cy="18.3" r="1.4" fill="#f4b93b" />
    </svg>
  );
}

export function ModuleSymbol({ symbol }: { symbol: LearningModule["symbol"] }) {
  switch (symbol) {
    case "division":
      return <DivisionMarkIcon size={26} />;
    case "house":
      return <LongDivisionHouseIcon size={26} />;
    case "multiply":
      return <span aria-hidden="true">×</span>;
    case "fractions":
      return <span aria-hidden="true">½</span>;
    case "ratios":
      return <span aria-hidden="true">%</span>;
    case "algebra":
      return <span aria-hidden="true">x</span>;
    case "geometry":
      return <span aria-hidden="true">△</span>;
  }
}
