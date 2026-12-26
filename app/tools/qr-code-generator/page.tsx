import type { Metadata } from "next";
import { QrCode } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { QrCodeGenerator } from "@/components/tools/qr-code-generator";

export const metadata: Metadata = {
  title: "QR Code Generator — TOOLBOX INDIA",
  description:
    "Generate QR codes for text, web addresses and Wi-Fi networks, entirely in your browser.",
};

export default function QrCodeGeneratorPage() {
  return (
    <ToolPage
      title="QR Code Generator"
      description="Make a QR code for text, a website, or Wi-Fi and download it as a PNG. Everything is generated on your device."
      category="Social Media Tools"
      icon={QrCode}
    >
      <QrCodeGenerator />
    </ToolPage>
  );
}
