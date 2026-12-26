import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { ScientificCalculator } from "@/components/tools/phase-six-tools";

export const metadata: Metadata = {
  title: "Scientific Calculator — TOOLBOX INDIA",
  description:
    "Calculate expressions with arithmetic, percentages, powers, parentheses and square roots using a safe browser-side parser.",
};

export default function ScientificCalculatorPage() {
  return (
    <ToolPage
      title="Scientific Calculator"
      description="Enter or build a mathematical expression with arithmetic, percentages, powers and square roots."
      category="Calculators"
      icon={Calculator}
    >
      <ScientificCalculator />
    </ToolPage>
  );
}
