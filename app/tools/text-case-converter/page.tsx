import type { Metadata } from "next";
import { Type } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { TextCaseConverter } from "@/components/tools/text-tools";

export const metadata: Metadata = {
  title: "Text Case Converter — TOOLBOX INDIA",
  description:
    "Convert text to uppercase, lowercase, title case, sentence case, or capitalize each word in your browser.",
};

export default function TextCaseConverterPage() {
  return (
    <ToolPage
      title="Text Case Converter"
      description="Change letter casing with an instant preview, then copy the result."
      category="Text Tools"
      icon={Type}
    >
      <TextCaseConverter />
    </ToolPage>
  );
}
