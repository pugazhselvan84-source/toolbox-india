import type { Metadata } from "next";
import { Type } from "lucide-react";
import { ToolPage } from "@/components/tool-page";
import { WordCounter } from "@/components/tools/word-counter";

export const metadata: Metadata = {
  title: "Word Counter — TOOLBOX INDIA",
  description:
    "Count words, characters, sentences and paragraphs, and estimate reading time directly in your browser.",
};

export default function WordCounterPage() {
  return (
    <ToolPage
      title="Word Counter"
      description="Get an instant breakdown of your text as you type or paste."
      category="Text Tools"
      icon={Type}
    >
      <WordCounter />
    </ToolPage>
  );
}
