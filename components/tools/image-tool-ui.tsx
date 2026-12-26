"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Download, ImagePlus } from "lucide-react";
import { ToolButton } from "@/components/tools/tool-ui";

export function ImageDropzone({
  accept,
  formats,
  multiple = false,
  disabled = false,
  onFiles,
}: {
  accept: string;
  formats: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
        accept={accept}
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
        <ImagePlus aria-hidden="true" size={20} />
      </div>
      <p className="mt-3 text-sm font-medium text-zinc-200">
        Drop {multiple ? "images" : "an image"} here or choose from your device
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        Supported: {formats}
      </p>
      <ToolButton
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        variant="secondary"
        ariaLabel={`Browse ${formats} image files`}
      >
        Browse files
      </ToolButton>
      <p className="mt-3 text-xs text-zinc-600">
        Files are processed locally in your browser and never uploaded.
      </p>
    </div>
  );
}

export function ImagePreview({
  src,
  alt,
  onLoad,
  onError,
  heightClass = "h-52",
}: {
  src: string;
  alt: string;
  onLoad?: (event: SyntheticEvent<HTMLImageElement>) => void;
  onError?: () => void;
  heightClass?: string;
}) {
  return (
    <div className={`relative flex ${heightClass} items-center justify-center overflow-hidden rounded-xl bg-white/[0.04]`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, 560px"
        className="object-contain"
        onLoad={onLoad}
        onError={onError}
      />
    </div>
  );
}

export function ImageDownload({
  href,
  fileName,
  children = "Download image",
}: {
  href: string;
  fileName: string;
  children?: ReactNode;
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

export function useBlobUrls() {
  const urls = useRef(new Set<string>());

  const clearBlobUrls = useCallback(() => {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current.clear();
  }, []);

  const createBlobUrl = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  }, []);

  useEffect(() => clearBlobUrls, [clearBlobUrls]);

  return { createBlobUrl, clearBlobUrls };
}
