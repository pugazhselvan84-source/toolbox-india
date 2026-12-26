import type { Metadata } from "next";
import { Link } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { UrlEncoderDecoder } from "@/components/tools/text-tools";

export const metadata: Metadata = {
  title: "URL Encoder and Decoder — TOOLBOX INDIA",
  description:
    "Encode or decode URL components and full URLs safely in your browser.",
};

export default function UrlEncoderDecoderPage() {
  return (
    <ToolPage
      title="URL Encoder / Decoder"
      description="Encode or decode text as a URL component or a full URL, entirely in your browser."
      category="Text Tools"
      icon={Link}
    >
      <UrlEncoderDecoder />
    </ToolPage>
  );
}
