import type { Metadata } from "next";
import { Images } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { PngToJpgConverter } from "@/components/tools/image-format-converters";

export const metadata: Metadata = {
  title: "PNG to JPG Converter — TOOLBOX INDIA",
  description:
    "Convert one or more PNG images to JPG with adjustable quality and a white background for transparency.",
};

export default function PngToJpgPage() {
  return (
    <ToolPage
      title="PNG to JPG Converter"
      description="Convert PNG images to JPG, choose the output quality, and preview before downloading."
      category="Image Tools"
      icon={Images}
    >
      <PngToJpgConverter />
    </ToolPage>
  );
}
