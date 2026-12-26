import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { DateDifferenceCalculator } from "@/components/tools/phase-six-tools";

export const metadata: Metadata = {
  title: "Date Difference Calculator — TOOLBOX INDIA",
  description:
    "Calculate the days, weeks and completed calendar months and years between two dates.",
};

export default function DateDifferencePage() {
  return (
    <ToolPage
      title="Date Difference Calculator"
      description="Compare two dates in days, weeks and completed calendar months and years."
      category="Date & Time Tools"
      icon={CalendarDays}
    >
      <DateDifferenceCalculator />
    </ToolPage>
  );
}
