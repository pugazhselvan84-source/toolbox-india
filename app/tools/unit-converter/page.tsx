import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { UnitConverter } from "@/components/tools/phase-six-tools";

export const metadata: Metadata = {
  title: "Unit Converter — TOOLBOX INDIA",
  description:
    "Convert length, weight, temperature, volume and area units instantly in your browser.",
};

export default function UnitConverterPage() {
  return (
    <ToolPage
      title="Unit Converter"
      description="Convert common length, weight, temperature, volume and area units."
      category="Calculators"
      icon={ArrowLeftRight}
    >
      <UnitConverter />
    </ToolPage>
  );
}
