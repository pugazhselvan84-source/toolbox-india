import type { Metadata } from "next";
import { FileImage } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PdfToImage } from "@/components/tools/pdf-tools";

export const metadata: Metadata = {
  title: "PDF to Image — TOOLBOX INDIA",
  description:
    "Convert PDF pages to PNG or JPG images in your browser, preview them, and download individually or as a ZIP.",
};

export default function PdfToImagePage() {
  return (
    <ToolPage
      title="PDF to Image"
      description="Convert one or all PDF pages to PNG or JPG, choose a resolution, and download your images."
      category="PDF Tools"
      icon={FileImage}
    >
      <PdfToImage />
    </ToolPage>
  );
}
