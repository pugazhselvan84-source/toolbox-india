import type { Metadata } from "next";
import { Braces } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { JsonFormatterValidator } from "@/components/tools/phase-seven-tools";

export const metadata: Metadata = {
  title: "JSON Formatter & Validator — TOOLBOX INDIA",
  description:
    "Format, minify and validate JSON in your browser while preserving original numeric literals.",
};

export default function JsonFormatterValidatorPage() {
  return (
    <ToolPage
      title="JSON Formatter & Validator"
      description="Format JSON with 2- or 4-space indentation, minify it, or check its syntax."
      category="Security & Developer Tools"
      icon={Braces}
    >
      <JsonFormatterValidator />
    </ToolPage>
  );
}
