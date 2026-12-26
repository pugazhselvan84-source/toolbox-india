import type { Metadata } from "next";
import { Scaling } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { ImageResizer } from "@/components/tools/image-resizer";

export const metadata: Metadata = {
  title: "Image Resizer — TOOLBOX INDIA",
  description:
    "Resize an image to custom pixel dimensions, preserve its aspect ratio and choose an output format locally.",
};

export default function ImageResizerPage() {
  return (
    <ToolPage
      title="Image Resizer"
      description="Set the image dimensions you need, keep the original proportions, and choose a format."
      category="Image Tools"
      icon={Scaling}
    >
      <ImageResizer />
    </ToolPage>
  );
}
