"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Clipboard,
  Download,
  FileOutput,
  RotateCcw,
} from "lucide-react";
import {
  ToolButton,
  ToolCard,
  ToolError,
} from "@/components/tools/tool-ui";

type TextAreaFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  hint?: string;
  readOnly?: boolean;
  rows?: number;
};

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  readOnly = false,
  rows = 7,
}: TextAreaFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange?.(event.currentTarget.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        rows={rows}
        className={`w-full resize-y rounded-xl border border-white/10 bg-[#111113] p-4 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10 ${
          readOnly ? "cursor-default" : ""
        }`}
      />
      {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-zinc-200"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
      >
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

function useCopyStatus() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Copied to clipboard.");
    } catch {
      setCopyStatus(
        "Clipboard access is unavailable. Select and copy the text manually.",
      );
    }
  }

  return { copyStatus, setCopyStatus, copyText };
}

function downloadText(text: string, fileName: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function TextControls({
  canCopy,
  onCopy,
  onClear,
  copyStatus,
  downloadName,
  downloadTextValue,
}: {
  canCopy: boolean;
  onCopy: () => void;
  onClear: () => void;
  copyStatus: string;
  downloadName?: string;
  downloadTextValue?: string;
}) {
  const [downloadError, setDownloadError] = useState("");

  function handleDownload() {
    if (!downloadName || downloadTextValue === undefined) return;
    setDownloadError("");
    try {
      downloadText(downloadTextValue, downloadName);
    } catch {
      setDownloadError("Could not start the download. Please try again.");
    }
  }

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-3">
        <ToolButton variant="secondary" onClick={onClear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear text
        </ToolButton>
        <ToolButton variant="secondary" onClick={onCopy} disabled={!canCopy}>
          {copyStatus === "Copied to clipboard." ? (
            <Check aria-hidden="true" size={15} />
          ) : (
            <Clipboard aria-hidden="true" size={15} />
          )}
          Copy result
        </ToolButton>
        {downloadName && downloadTextValue !== undefined && (
          <ToolButton
            variant="secondary"
            onClick={handleDownload}
            disabled={!canCopy}
          >
            <Download aria-hidden="true" size={15} />
            Download result
          </ToolButton>
        )}
      </div>
      <ToolError>{downloadError}</ToolError>
      <p
        role="status"
        aria-live="polite"
        className="mt-3 min-h-5 text-xs text-zinc-400"
      >
        {copyStatus}
      </p>
    </>
  );
}

function CheckboxField({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: string;
}) {
  return (
    <label
      htmlFor={id}
      className="inline-flex min-h-11 items-center gap-2.5 text-sm text-zinc-300"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
      />
      {children}
    </label>
  );
}

type CaseMode = "upper" | "lower" | "title" | "sentence" | "capitalize";

function capitalizeFirstLetter(value: string, lowercaseRest: boolean) {
  const source = lowercaseRest ? value.toLocaleLowerCase() : value;
  return source.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase());
}

function transformWords(
  text: string,
  lowercaseRest: boolean,
): string {
  const transform = (word: string) =>
    capitalizeFirstLetter(word, lowercaseRest);
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
    return Array.from(segmenter.segment(text), ({ segment, isWordLike }) =>
      isWordLike ? transform(segment) : segment,
    ).join("");
  }
  return text.replace(
    /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu,
    transform,
  );
}

function convertCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case "upper":
      return text.toLocaleUpperCase();
    case "lower":
      return text.toLocaleLowerCase();
    case "title":
      return transformWords(text, true);
    case "sentence": {
      const lowercase = text.toLocaleLowerCase();
      if (typeof Intl.Segmenter === "function") {
        const segmenter = new Intl.Segmenter(undefined, {
          granularity: "sentence",
        });
        return Array.from(segmenter.segment(lowercase), ({ segment }) =>
          capitalizeFirstLetter(segment, false),
        ).join("");
      }
      return lowercase.replace(
        /(^|[.!?।॥]+[\s"'“‘([{]*)(\p{L})/gu,
        (_match, prefix: string, letter: string) =>
          `${prefix}${letter.toLocaleUpperCase()}`,
      );
    }
    case "capitalize":
      return transformWords(text, false);
  }
}

export function TextCaseConverter() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<CaseMode>("title");
  const { copyStatus, setCopyStatus, copyText } = useCopyStatus();
  const preview = useMemo(() => convertCase(text, mode), [mode, text]);

  function clear() {
    setText("");
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <TextAreaField
        id="case-converter-input"
        label="Your text"
        value={text}
        onChange={(value) => {
          setText(value);
          setCopyStatus("");
        }}
        placeholder="Type or paste your text here..."
      />
      <div className="mt-5">
        <SelectField
          id="case-converter-mode"
          label="Convert to"
          value={mode}
          onChange={(value) => setMode(value as CaseMode)}
          options={[
            { value: "upper", label: "UPPERCASE" },
            { value: "lower", label: "lowercase" },
            { value: "title", label: "Title Case" },
            { value: "sentence", label: "Sentence case" },
            { value: "capitalize", label: "Capitalize Each Word" },
          ]}
        />
      </div>
      <div className="mt-5">
        <TextAreaField
          id="case-converter-preview"
          label="Live preview"
          value={preview}
          readOnly
          rows={7}
          placeholder="Your converted text will appear here."
        />
      </div>
      <TextControls
        canCopy={text.length > 0}
        onCopy={() => void copyText(preview)}
        onClear={clear}
        copyStatus={copyStatus}
      />
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        Case changes use your browser&apos;s Unicode casing rules. Scripts
        without uppercase or lowercase forms, including Tamil, stay unchanged.
      </p>
    </ToolCard>
  );
}

function getLines(text: string): string[] {
  return text.length === 0 ? [] : text.split(/\r\n|\n|\r/);
}

export function RemoveDuplicateLines() {
  const [text, setText] = useState("");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const { copyStatus, setCopyStatus, copyText } = useCopyStatus();
  const { lines, result, remainingLineCount } = useMemo(() => {
    const lines = getLines(text);
    const seen = new Set<string>();
    const uniqueLines = lines.filter((line) => {
      const key = ignoreCase ? line.toLocaleLowerCase() : line;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return {
      lines,
      result: uniqueLines.join("\n"),
      remainingLineCount: uniqueLines.length,
    };
  }, [ignoreCase, text]);

  function clear() {
    setText("");
    setIgnoreCase(false);
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <TextAreaField
        id="remove-duplicates-input"
        label="Your lines"
        value={text}
        onChange={(value) => {
          setText(value);
          setCopyStatus("");
        }}
        placeholder="Paste or type one item per line..."
      />
      <div className="mt-3">
        <CheckboxField
          id="remove-duplicates-ignore-case"
          checked={ignoreCase}
          onChange={(value) => {
            setIgnoreCase(value);
            setCopyStatus("");
          }}
        >
          Ignore case when comparing lines
        </CheckboxField>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-xs font-medium text-zinc-500">Original lines</p>
          <p className="mt-2 text-xl font-semibold text-white">{lines.length}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-xs font-medium text-zinc-500">Remaining lines</p>
          <p className="mt-2 text-xl font-semibold text-white">
            {remainingLineCount}
          </p>
        </div>
      </div>
      <div className="mt-5">
        <TextAreaField
          id="remove-duplicates-output"
          label="Result"
          value={result}
          readOnly
          placeholder="Unique lines will appear here."
        />
      </div>
      <TextControls
        canCopy={text.length > 0}
        onCopy={() => void copyText(result)}
        onClear={clear}
        copyStatus={copyStatus}
        downloadName="unique-lines.txt"
        downloadTextValue={result}
      />
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        The first occurrence of each line is kept. Blank lines are treated as
        lines too; comparisons do not trim whitespace.
      </p>
    </ToolCard>
  );
}

type SortMode = "az" | "za" | "reverse";

export function TextSorter() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<SortMode>("az");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const { copyStatus, setCopyStatus, copyText } = useCopyStatus();
  const result = useMemo(() => {
    const lines = getLines(text);
    if (mode === "reverse") return lines.reverse().join("\n");
    const collator = new Intl.Collator(undefined, {
      numeric: true,
      sensitivity: ignoreCase ? "base" : "variant",
    });
    return lines
      .map((line, index) => ({ line, index }))
      .sort((first, second) => {
        const comparison = collator.compare(first.line, second.line);
        const order = mode === "za" ? -comparison : comparison;
        return order || first.index - second.index;
      })
      .map(({ line }) => line)
      .join("\n");
  }, [ignoreCase, mode, text]);

  function clear() {
    setText("");
    setMode("az");
    setIgnoreCase(false);
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <TextAreaField
        id="text-sorter-input"
        label="Your lines"
        value={text}
        onChange={(value) => {
          setText(value);
          setCopyStatus("");
        }}
        placeholder="Paste or type one item per line..."
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <SelectField
          id="text-sorter-mode"
          label="Sort order"
          value={mode}
          onChange={(value) => setMode(value as SortMode)}
          options={[
            { value: "az", label: "A to Z" },
            { value: "za", label: "Z to A" },
            { value: "reverse", label: "Reverse line order" },
          ]}
        />
        <div className="flex items-end">
          <CheckboxField
            id="text-sorter-ignore-case"
            checked={ignoreCase}
            onChange={(value) => {
              setIgnoreCase(value);
              setCopyStatus("");
            }}
          >
            Ignore case when sorting
          </CheckboxField>
        </div>
      </div>
      <div className="mt-5">
        <TextAreaField
          id="text-sorter-output"
          label="Sorted result"
          value={result}
          readOnly
          placeholder="Sorted lines will appear here."
        />
      </div>
      <TextControls
        canCopy={text.length > 0}
        onCopy={() => void copyText(result)}
        onClear={clear}
        copyStatus={copyStatus}
        downloadName="sorted-lines.txt"
        downloadTextValue={result}
      />
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        Alphabetical sorting uses your browser&apos;s locale-aware natural
        ordering, so numbers such as 2 sort before 10.
      </p>
    </ToolCard>
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function FindAndReplace() {
  const [text, setText] = useState("");
  const [find, setFind] = useState("");
  const [replacement, setReplacement] = useState("");
  const [replaceAll, setReplaceAll] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const { copyStatus, setCopyStatus, copyText } = useCopyStatus();

  const outcome = useMemo(() => {
    if (!find) {
      return {
        result: text,
        replacements: 0,
        error: text ? "Enter text to find." : "",
      };
    }
    const flags = `${replaceAll ? "g" : ""}${caseSensitive ? "" : "i"}u`;
    const pattern = new RegExp(escapeRegExp(find), flags);
    let replacements = 0;
    const result = text.replace(pattern, () => {
      replacements += 1;
      return replacement;
    });
    return { result, replacements, error: "" };
  }, [caseSensitive, find, replaceAll, replacement, text]);

  function clear() {
    setText("");
    setFind("");
    setReplacement("");
    setReplaceAll(true);
    setCaseSensitive(false);
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <TextAreaField
        id="find-replace-input"
        label="Your text"
        value={text}
        onChange={(value) => {
          setText(value);
          setCopyStatus("");
        }}
        placeholder="Type or paste your text here..."
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="find-replace-find"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Find
          </label>
          <input
            id="find-replace-find"
            type="text"
            value={find}
            onChange={(event) => {
              setFind(event.currentTarget.value);
              setCopyStatus("");
            }}
            placeholder="Text to find"
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          />
        </div>
        <div>
          <label
            htmlFor="find-replace-replacement"
            className="mb-2 block text-sm font-medium text-zinc-200"
          >
            Replace with
          </label>
          <input
            id="find-replace-replacement"
            type="text"
            value={replacement}
            onChange={(event) => {
              setReplacement(event.currentTarget.value);
              setCopyStatus("");
            }}
            placeholder="Replacement text"
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
        <CheckboxField
          id="find-replace-all"
          checked={replaceAll}
          onChange={(value) => {
            setReplaceAll(value);
            setCopyStatus("");
          }}
        >
          Replace all matches
        </CheckboxField>
        <CheckboxField
          id="find-replace-case-sensitive"
          checked={caseSensitive}
          onChange={(value) => {
            setCaseSensitive(value);
            setCopyStatus("");
          }}
        >
          Case-sensitive
        </CheckboxField>
      </div>
      <ToolError>{outcome.error}</ToolError>
      <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <p className="text-xs font-medium text-zinc-500">Replacements</p>
        <p className="mt-2 text-xl font-semibold text-white">
          {outcome.replacements}
        </p>
      </div>
      <div className="mt-5">
        <TextAreaField
          id="find-replace-output"
          label="Result preview"
          value={outcome.result}
          readOnly
          placeholder="The replaced text will appear here."
        />
      </div>
      <TextControls
        canCopy={text.length > 0 && find.length > 0 && !outcome.error}
        onCopy={() => void copyText(outcome.result)}
        onClear={clear}
        copyStatus={copyStatus}
      />
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        Find values are treated as literal text, not regular expressions.
        Replacement text is inserted exactly as entered.
      </p>
    </ToolCard>
  );
}

type UrlAction = "encode" | "decode";
type UrlMode = "component" | "url";

export function UrlEncoderDecoder() {
  const [text, setText] = useState("");
  const [action, setAction] = useState<UrlAction>("encode");
  const [mode, setMode] = useState<UrlMode>("component");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { copyStatus, setCopyStatus, copyText } = useCopyStatus();

  function processText() {
    setCopyStatus("");
    setError("");
    setResult(null);
    if (!text) {
      setError("Enter text or a URL to process.");
      return;
    }
    try {
      const encode = mode === "component" ? encodeURIComponent : encodeURI;
      const decode = mode === "component" ? decodeURIComponent : decodeURI;
      setResult(action === "encode" ? encode(text) : decode(text));
    } catch {
      setError(
        "Could not decode this value. Check that its percent-encoding is valid.",
      );
    }
  }

  function clear() {
    setText("");
    setAction("encode");
    setMode("component");
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  return (
    <ToolCard>
      <TextAreaField
        id="url-encoder-input"
        label="Text or URL"
        value={text}
        onChange={(value) => {
          setText(value);
          setResult(null);
          setError("");
          setCopyStatus("");
        }}
        placeholder="Paste a URL or text here..."
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <SelectField
          id="url-encoder-action"
          label="Action"
          value={action}
          onChange={(value) => {
            setAction(value as UrlAction);
            setResult(null);
            setError("");
            setCopyStatus("");
          }}
          options={[
            { value: "encode", label: "URL Encode" },
            { value: "decode", label: "URL Decode" },
          ]}
        />
        <SelectField
          id="url-encoder-mode"
          label="Encoding mode"
          value={mode}
          onChange={(value) => {
            setMode(value as UrlMode);
            setResult(null);
            setError("");
            setCopyStatus("");
          }}
          options={[
            { value: "component", label: "Component" },
            { value: "url", label: "Full URL" },
          ]}
          hint={
            mode === "component"
              ? "Encodes reserved URL characters too."
              : "Keeps URL separators such as /, ?, # and &."
          }
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={processText}>
          <FileOutput aria-hidden="true" size={16} />
          {action === "encode" ? "Encode" : "Decode"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear text
        </ToolButton>
      </div>
      <ToolError>{error}</ToolError>
      {result !== null && (
        <div className="mt-5">
          <TextAreaField
            id="url-encoder-output"
            label="Result"
            value={result}
            readOnly
            placeholder="Processed text will appear here."
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <ToolButton
              variant="secondary"
              onClick={() => void copyText(result)}
            >
              {copyStatus === "Copied to clipboard." ? (
                <Check aria-hidden="true" size={15} />
              ) : (
                <Clipboard aria-hidden="true" size={15} />
              )}
              Copy result
            </ToolButton>
          </div>
          <p
            role="status"
            aria-live="polite"
            className="mt-3 min-h-5 text-xs text-zinc-400"
          >
            {copyStatus}
          </p>
        </div>
      )}
      <p className="mt-3 text-xs leading-5 text-zinc-500">
        URL encoding is performed locally with your browser&apos;s built-in
        functions. Full URL mode preserves URL separators; component mode
        encodes them.
      </p>
    </ToolCard>
  );
}
