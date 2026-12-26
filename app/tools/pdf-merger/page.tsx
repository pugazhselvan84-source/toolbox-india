import type { Metadata } from "next";
import { Combine } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PdfMerger } from "@/components/tools/pdf-tools";

export const metadata: Metadata = {
  title: "PDF Merger — TOOLBOX INDIA",
  description:
    "Merge and reorder PDF files directly in your browser. Your documents stay on your device.",
};

export default function PdfMergerPage() {
  return (
    <ToolPage
      title="PDF Merger"
      description="Combine multiple PDF files in your chosen order and download one document."
      category="PDF Tools"
      icon={Combine}
    >
      <PdfMerger />
    </ToolPage>
  );
}
