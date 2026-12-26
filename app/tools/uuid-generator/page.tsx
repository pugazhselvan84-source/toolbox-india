import type { Metadata } from "next";
import { Fingerprint } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { UuidGenerator } from "@/components/tools/phase-seven-tools";

export const metadata: Metadata = {
  title: "UUID Generator — TOOLBOX INDIA",
  description:
    "Generate up to 100 secure version 4 UUIDs in your browser with Web Crypto.",
};

export default function UuidGeneratorPage() {
  return (
    <ToolPage
      title="UUID Generator"
      description="Create standard version 4 UUIDs securely, one at a time or in batches of up to 100."
      category="Security & Developer Tools"
      icon={Fingerprint}
    >
      <UuidGenerator />
    </ToolPage>
  );
}
