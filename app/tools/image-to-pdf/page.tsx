import type { Metadata } from "next";
import { FileImage } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { ImageToPdfConverter } from "@/components/tools/image-to-pdf";

export const metadata: Metadata = {
  title: "Image to PDF Converter — TOOLBOX INDIA",
  description:
    "Combine JPG and PNG images into an A4 PDF. Reorder pages and download the result, with all processing done locally.",
};

export default function ImageToPdfPage() {
  return (
    <ToolPage
      title="Image to PDF Converter"
      description="Combine JPG and PNG files into one PDF, arrange the page order, and fit each image neatly. Images are processed on your device."
      category="PDF Tools"
      icon={FileImage}
    >
      <ImageToPdfConverter />
    </ToolPage>
  );
}
