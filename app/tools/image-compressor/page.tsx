import type { Metadata } from "next";
import { ImageDown } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { ImageCompressor } from "@/components/tools/image-compressor";

export const metadata: Metadata = {
  title: "Image Compressor — TOOLBOX INDIA",
  description:
    "Compress JPG, PNG and WebP images in your browser. Adjust quality, compare file sizes and download the result.",
};

export default function ImageCompressorPage() {
  return (
    <ToolPage
      title="Image Compressor"
      description="Make image files smaller with adjustable quality and a preview before download."
      category="Image Tools"
      icon={ImageDown}
    >
      <ImageCompressor />
    </ToolPage>
  );
}
