import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { BmiCalculator } from "@/components/tools/bmi-calculator";

export const metadata: Metadata = {
  title: "BMI Calculator — TOOLBOX INDIA",
  description:
    "Calculate your Body Mass Index using your weight in kilograms and height in centimetres.",
};

export default function BmiCalculatorPage() {
  return (
    <ToolPage
      title="BMI Calculator"
      description="Calculate your BMI using your weight and height, with a simple adult category indicator."
      category="Calculators"
      icon={Calculator}
    >
      <BmiCalculator />
    </ToolPage>
  );
}
