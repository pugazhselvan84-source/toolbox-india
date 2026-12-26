"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { Download, FileUp } from "lucide-react";
import { ToolButton } from "@/components/tools/tool-ui";

export function PdfDropzone({
  multiple = false,
  disabled = false,
  onFiles,
}: {
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const label = multiple ? "PDF files" : "a PDF";

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border border-dashed p-6 text-center transition sm:p-8 ${
        dragging
          ? "border-violet-400 bg-violet-400/[0.08]"
          : "border-white/15 bg-white/[0.02]"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => {
          onFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
      />
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
        <FileUp aria-hidden="true" size={20} />
      </div>
      <p className="mt-3 text-sm font-medium text-zinc-200">
        Drop {label} here or choose from your device
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        PDF only · up to 100 MB total per operation
      </p>
      <ToolButton
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        variant="secondary"
        ariaLabel={`Browse ${label}`}
      >
        Browse files
      </ToolButton>
      <p className="mt-3 text-xs text-zinc-600">
        Processed locally in your browser. Your PDF is never uploaded.
      </p>
    </div>
  );
}

export function PdfDownload({
  href,
  fileName,
  children,
}: {
  href: string;
  fileName: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      download={fileName}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
    >
      <Download aria-hidden="true" size={16} />
      {children}
    </a>
  );
}
