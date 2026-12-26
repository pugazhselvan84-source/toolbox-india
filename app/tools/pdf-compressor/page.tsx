import type { Metadata } from "next";
import { Minimize2 } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PdfCompressor } from "@/components/tools/pdf-tools";

export const metadata: Metadata = {
  title: "PDF Compressor — TOOLBOX INDIA",
  description:
    "Safely rewrite PDF structure locally and see the actual output size without degrading document images.",
};

export default function PdfCompressorPage() {
  return (
    <ToolPage
      title="PDF Compressor"
      description="Try safe structural optimization and see the actual file-size change before downloading."
      category="PDF Tools"
      icon={Minimize2}
    >
      <PdfCompressor />
    </ToolPage>
  );
}
