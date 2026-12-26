"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { formatBytes } from "@/components/tools/image-utils";

export const MAX_PDF_BYTES = 100 * 1024 * 1024;
export const MAX_PDF_FILES = 20;
export const MAX_IMAGE_PAGES = 50;
const MAX_CANVAS_PIXELS = 40_000_000;

export const formatPdfBytes = formatBytes;

export function getPdfBaseName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "") || "document";
}

export function validatePdfFiles(files: File[]): string | null {
  const invalid = files.find(
    (file) =>
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf"),
  );
  if (invalid) return `${invalid.name} is not a PDF file.`;
  const oversized = files.find((file) => file.size > MAX_PDF_BYTES);
  if (oversized) {
    return `${oversized.name} is over the 100 MB per-file browser limit.`;
  }
  const empty = files.find((file) => file.size === 0);
  if (empty) return `${empty.name} is empty.`;
  return null;
}

export async function openPdfJsDocument(file: File): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
  });
  return loadingTask.promise;
}

export async function renderPdfPage(
  page: PDFPageProxy,
  scale: number,
  output: "image/png" | "image/jpeg",
  quality = 0.9,
): Promise<Blob> {
  const viewport = page.getViewport({ scale });
  if (viewport.width * viewport.height > MAX_CANVAS_PIXELS) {
    throw new Error(
      "This page is too large at the selected resolution. Choose a lower resolution.",
    );
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d", { alpha: output === "image/png" });
  if (!context) {
    throw new Error("Your browser could not prepare a canvas for this page.");
  }
  try {
    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(
        resolve,
        output,
        output === "image/jpeg" ? quality : undefined,
      ),
    );
    if (!blob) throw new Error("Your browser could not create this image.");
    return blob;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export function usePdfInput(multiple = false) {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [readingPages, setReadingPages] = useState(false);

  const selectFiles = useCallback(
    (selected: File[]) => {
      if (selected.length === 0) return;
      const reject = (message: string) => {
        if (!multiple) {
          setFiles([]);
          setPageCount(null);
        }
        setError(message);
      };
      if (!multiple && selected.length !== 1) {
        reject("Choose one PDF file at a time.");
        return;
      }
      const nextFiles = multiple ? [...files, ...selected] : selected;
      if (nextFiles.length > MAX_PDF_FILES) {
        reject(`Choose no more than ${MAX_PDF_FILES} PDF files.`);
        return;
      }
      const validationError = validatePdfFiles(nextFiles);
      if (validationError) {
        reject(validationError);
        return;
      }
      if (nextFiles.reduce((total, file) => total + file.size, 0) > MAX_PDF_BYTES) {
        reject("The total PDF size cannot exceed 100 MB in one operation.");
        return;
      }
      setError("");
      setPageCount(null);
      setFiles(nextFiles);
    },
    [files, multiple],
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
    setError("");
    setPageCount(null);
    setReadingPages(false);
  }, []);

  const file = !multiple && files.length === 1 ? files[0] : null;
  useEffect(() => {
    if (!file) return;
    let active = true;
    let documentProxy: PDFDocumentProxy | undefined;
    let disposed = false;
    const disposeDocument = () => {
      if (!documentProxy || disposed) return Promise.resolve();
      disposed = true;
      return documentProxy.destroy();
    };
    setReadingPages(true);
    setPageCount(null);

    void (async () => {
      try {
        documentProxy = await openPdfJsDocument(file);
        if (active) setPageCount(documentProxy.numPages);
      } catch {
        if (active) {
          setError(
            "Could not read this PDF. It may be damaged, password-protected, or unsupported.",
          );
        }
      } finally {
        await disposeDocument();
        if (active) setReadingPages(false);
      }
    })();

    return () => {
      active = false;
      void disposeDocument();
    };
  }, [file]);

  return {
    files,
    setFiles,
    file,
    error,
    setError,
    pageCount,
    readingPages,
    selectFiles,
    clearFiles,
  };
}

export function usePdfObjectUrls() {
  const urls = useRef(new Set<string>());
  const clear = useCallback(() => {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current.clear();
  }, []);
  const create = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  }, []);
  useEffect(() => clear, [clear]);
  return { create, clear };
}

export function parsePdfPageRanges(value: string, pageCount: number): number[] {
  const ranges = value.split(",").map((range) => range.trim());
  if (ranges.length === 0 || ranges.some((range) => !range)) {
    throw new Error("Enter page numbers or ranges, such as 1-3, 5.");
  }
  const pages = new Set<number>();
  for (const range of ranges) {
    if (!/^\d+(?:\s*-\s*\d+)?$/.test(range)) {
      throw new Error(`“${range}” is not a valid page number or range.`);
    }
    const [startText, endText] = range.split("-").map((part) => part.trim());
    const start = Number(startText);
    const end = endText ? Number(endText) : start;
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Page range “${range}” must be between 1 and ${pageCount}.`);
    }
    for (let page = start; page <= end; page += 1) pages.add(page);
  }
  return Array.from(pages);
}

export function getErrorMessage(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback;
}
