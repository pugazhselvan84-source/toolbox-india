import type { Metadata } from "next";
import { Scissors } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PdfSplitter } from "@/components/tools/pdf-tools";

export const metadata: Metadata = {
  title: "PDF Splitter — TOOLBOX INDIA",
  description:
    "Extract selected pages or multiple page ranges from a PDF in your browser.",
};

export default function PdfSplitterPage() {
  return (
    <ToolPage
      title="PDF Splitter"
      description="Choose page numbers or multiple ranges to extract into a new PDF."
      category="PDF Tools"
      icon={Scissors}
    >
      <PdfSplitter />
    </ToolPage>
  );
}
