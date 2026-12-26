import type { Metadata } from "next";
import { Braces } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { Base64EncoderDecoder } from "@/components/tools/phase-seven-tools";

export const metadata: Metadata = {
  title: "Base64 Encoder / Decoder — TOOLBOX INDIA",
  description:
    "Encode or decode standard Base64 text with Unicode support entirely in your browser.",
};

export default function Base64EncoderDecoderPage() {
  return (
    <ToolPage
      title="Base64 Encoder / Decoder"
      description="Encode text to standard Base64 or decode Base64 into UTF-8 text locally."
      category="Security & Developer Tools"
      icon={Braces}
    >
      <Base64EncoderDecoder />
    </ToolPage>
  );
}
