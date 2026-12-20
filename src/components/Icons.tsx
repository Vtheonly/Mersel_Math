import { Divide, Calculator, X, ChartPie, Percent, Variable, TriangleRight } from "lucide-react";
import type { LearningModule } from "../types/platform";

const symbols = {
  division: Divide, house: Calculator, multiply: X, fractions: ChartPie,
  ratios: Percent, algebra: Variable, geometry: TriangleRight,
};

export function ModuleSymbol({ symbol }: { symbol: LearningModule["symbol"] }) {
  const Icon = symbols[symbol];
  return <Icon size={26} aria-hidden="true" />;
}
