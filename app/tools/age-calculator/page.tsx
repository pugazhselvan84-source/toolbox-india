import type { Metadata } from "next";
import { Baby } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { AgeCalculator } from "@/components/tools/age-calculator";

export const metadata: Metadata = {
  title: "Age Calculator — TOOLBOX INDIA",
  description:
    "Calculate your exact age in years, months and days, plus total days and your next birthday countdown.",
};

export default function AgeCalculatorPage() {
  return (
    <ToolPage
      title="Age Calculator"
      description="Find your age and see how long until your next birthday. Your date stays in your browser."
      category="Calculators"
      icon={Baby}
    >
      <AgeCalculator />
    </ToolPage>
  );
}
