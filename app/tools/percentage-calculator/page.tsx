import type { Metadata } from "next";
import { Percent } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PercentageCalculator } from "@/components/tools/percentage-calculator";

export const metadata: Metadata = {
  title: "Percentage Calculator — TOOLBOX INDIA",
  description:
    "Calculate a percentage of a number, find what percentage one value is of another, or calculate percentage change.",
};

export default function PercentageCalculatorPage() {
  return (
    <ToolPage
      title="Percentage Calculator"
      description="Solve common percentage questions and percentage changes with instant results."
      category="Student Tools"
      icon={Percent}
    >
      <PercentageCalculator />
    </ToolPage>
  );
}
