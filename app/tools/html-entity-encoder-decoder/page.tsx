import type { Metadata } from "next";
import { Code } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { HtmlEntityEncoderDecoder } from "@/components/tools/network-web-tools";

export const metadata: Metadata = {
  title: "HTML Entity Encoder / Decoder — TOOLBOX INDIA",
  description:
    "Encode and decode common HTML entities locally without executing HTML.",
};

export default function HtmlEntityEncoderDecoderPage() {
  return (
    <ToolPage
      title="HTML Entity Encoder / Decoder"
      description="Encode HTML special characters or decode supported named and numeric entities."
      category="Network & Web Tools"
      icon={Code}
    >
      <HtmlEntityEncoderDecoder />
    </ToolPage>
  );
}
