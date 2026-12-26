import type { Metadata } from "next";
import { Search } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { FindAndReplace } from "@/components/tools/text-tools";

export const metadata: Metadata = {
  title: "Find and Replace — TOOLBOX INDIA",
  description:
    "Find literal text, replace the first or all matches, and preview the result locally in your browser.",
};

export default function FindAndReplacePage() {
  return (
    <ToolPage
      title="Find and Replace"
      description="Preview literal text replacements with case-sensitive and replace-all options."
      category="Text Tools"
      icon={Search}
    >
      <FindAndReplace />
    </ToolPage>
  );
}
