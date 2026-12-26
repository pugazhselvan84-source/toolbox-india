import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { TextSorter } from "@/components/tools/text-tools";

export const metadata: Metadata = {
  title: "Text Sorter — TOOLBOX INDIA",
  description:
    "Sort text lines A to Z or Z to A, reverse their order, and naturally sort numbers.",
};

export default function TextSorterPage() {
  return (
    <ToolPage
      title="Text Sorter"
      description="Sort lines alphabetically, naturally by number, or reverse their order."
      category="Text Tools"
      icon={ArrowUpRight}
    >
      <TextSorter />
    </ToolPage>
  );
}
