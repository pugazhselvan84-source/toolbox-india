import type { Metadata } from "next";
import { Images } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { JpgToPngConverter } from "@/components/tools/image-format-converters";

export const metadata: Metadata = {
  title: "JPG to PNG Converter — TOOLBOX INDIA",
  description:
    "Convert one or more JPG or JPEG images to PNG in your browser and download each converted image.",
};

export default function JpgToPngPage() {
  return (
    <ToolPage
      title="JPG to PNG Converter"
      description="Convert JPG and JPEG images to PNG on your device. You can select multiple images."
      category="Image Tools"
      icon={Images}
    >
      <JpgToPngConverter />
    </ToolPage>
  );
}
