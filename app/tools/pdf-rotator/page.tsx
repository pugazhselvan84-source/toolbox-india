import type { Metadata } from "next";
import { RotateCw } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PdfRotator } from "@/components/tools/pdf-tools";

export const metadata: Metadata = {
  title: "PDF Rotator — TOOLBOX INDIA",
  description:
    "Rotate individual PDF pages or all pages by 90, 180, or 270 degrees in your browser.",
};

export default function PdfRotatorPage() {
  return (
    <ToolPage
      title="PDF Rotator"
      description="Set clockwise rotations for individual pages or apply a rotation to every page."
      category="PDF Tools"
      icon={RotateCw}
    >
      <PdfRotator />
    </ToolPage>
  );
}
