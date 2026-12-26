import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { RemoveDuplicateLines } from "@/components/tools/text-tools";

export const metadata: Metadata = {
  title: "Remove Duplicate Lines — TOOLBOX INDIA",
  description:
    "Remove repeated text lines while preserving their first occurrence, with an optional case-insensitive comparison.",
};

export default function RemoveDuplicateLinesPage() {
  return (
    <ToolPage
      title="Remove Duplicate Lines"
      description="Keep the first occurrence of each line and optionally ignore letter case."
      category="Text Tools"
      icon={FileText}
    >
      <RemoveDuplicateLines />
    </ToolPage>
  );
}
