import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { TimeZoneConverter } from "@/components/tools/phase-six-tools";

export const metadata: Metadata = {
  title: "Time Zone Converter — TOOLBOX INDIA",
  description:
    "Convert local date and time between IANA time zones with daylight-saving transitions handled in your browser.",
};

export default function TimeZoneConverterPage() {
  return (
    <ToolPage
      title="Time Zone Converter"
      description="Convert a local date and time between time zones, accounting for daylight-saving changes."
      category="Date & Time Tools"
      icon={Clock}
    >
      <TimeZoneConverter />
    </ToolPage>
  );
}
