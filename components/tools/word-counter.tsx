"use client";

import { useMemo, useState } from "react";
import { Check, Clipboard, RotateCcw } from "lucide-react";
import { ToolButton, ToolCard } from "@/components/tools/tool-ui";

function countWords(text: string): number {
  if (typeof Intl.Segmenter === "function") {
    let count = 0;
    for (const segment of new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)) {
      if (segment.isWordLike) count += 1;
    }
    return count;
  }
  return text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export function WordCounter() {
  const [text, setText] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const stats = useMemo(() => {
    const words = countWords(text);
    const sentences = text.match(/[.!?]+/g)?.length ?? (text.trim() ? 1 : 0);
    const paragraphs = text
      .split(/\r?\n(?:[ \t]*\r?\n)+/)
      .filter((paragraph) => paragraph.trim().length > 0).length;
    return {
      words,
      characters: Array.from(text).length,
      charactersNoSpaces: Array.from(text.replace(/\s/g, "")).length,
      sentences,
      paragraphs,
      readingTime:
        words === 0 ? "0 min" : words < 200 ? "Less than 1 min" : `${Math.ceil(words / 200)} min`,
    };
  }, [text]);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Text copied to clipboard.");
    } catch {
      setCopyStatus("Could not access the clipboard. You can select and copy the text manually.");
    }
  }

  function clearText() {
    setText("");
    setCopyStatus("");
  }

  const metrics = [
    ["Words", stats.words],
    ["Characters", stats.characters],
    ["Without spaces", stats.charactersNoSpaces],
    ["Sentences", stats.sentences],
    ["Paragraphs", stats.paragraphs],
    ["Reading time", stats.readingTime],
  ];

  return (
    <ToolCard>
      <label htmlFor="word-counter-text" className="mb-2 block text-sm font-medium text-zinc-200">
        Your text
      </label>
      <textarea
        id="word-counter-text"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setCopyStatus("");
        }}
        placeholder="Type or paste your text here..."
        className="min-h-52 w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-4 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <ToolButton variant="secondary" onClick={clearText}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear text
        </ToolButton>
        <ToolButton variant="secondary" onClick={copyText} disabled={!text}>
          {copyStatus === "Text copied to clipboard." ? (
            <Check aria-hidden="true" size={15} />
          ) : (
            <Clipboard aria-hidden="true" size={15} />
          )}
          Copy text
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {copyStatus}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-xs font-medium text-zinc-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-white">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs leading-5 text-zinc-500">
        Counts update as you type. Reading time is estimated at 200 words per
        minute; all text is processed in your browser.
      </p>
    </ToolCard>
  );
}
