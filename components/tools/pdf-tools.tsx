"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  FileOutput,
  FileText,
  RotateCcw,
  RotateCw,
  X,
} from "lucide-react";
import {
  PdfDownload,
  PdfDropzone,
} from "@/components/tools/pdf-tool-ui";
import {
  getErrorMessage,
  getPdfBaseName,
  MAX_IMAGE_PAGES,
  openPdfJsDocument,
  parsePdfPageRanges,
  renderPdfPage,
  formatPdfBytes,
  usePdfInput,
  usePdfObjectUrls,
} from "@/components/tools/pdf-utils";
import {
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type PdfResult = { url: string; size: number };
type ImageResult = { url: string; name: string; blob: Blob };
type Rotation = 0 | 90 | 180 | 270;

const rotationOptions: Rotation[] = [0, 90, 180, 270];

function createPdfBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: "application/pdf" });
}

function SelectField({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-zinc-200">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        disabled={disabled}
        className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
      >
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function PageCount({ count, loading }: { count: number | null; loading: boolean }) {
  return (
    <p className="mt-4 text-sm text-zinc-400" role="status" aria-live="polite">
      {loading
        ? "Reading page count…"
        : count === null
          ? ""
          : `${count} page${count === 1 ? "" : "s"}`}
    </p>
  );
}

export function PdfMerger() {
  const input = usePdfInput(true);
  const urls = usePdfObjectUrls();
  const [result, setResult] = useState<PdfResult | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  function clearResult() {
    urls.clear();
    setResult(null);
  }

  function chooseFiles(files: File[]) {
    clearResult();
    setError("");
    setStatus("");
    input.selectFiles(files);
  }

  function clear() {
    input.clearFiles();
    clearResult();
    setError("");
    setStatus("");
  }

  function moveFile(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= input.files.length) return;
    const reordered = [...input.files];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    input.setFiles(reordered);
    clearResult();
  }

  function removeFile(index: number) {
    input.setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
    clearResult();
  }

  async function mergePdfs() {
    if (input.files.length < 2) {
      setError("Add at least two PDF files before merging.");
      return;
    }
    setProcessing(true);
    setError("");
    clearResult();
    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      for (let index = 0; index < input.files.length; index += 1) {
        const file = input.files[index];
        setStatus(`Adding ${file.name} (${index + 1} of ${input.files.length})…`);
        const source = await PDFDocument.load(await file.arrayBuffer());
        const pages = await merged.copyPages(source, source.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }
      setStatus("Preparing the merged PDF…");
      const bytes = await merged.save({ useObjectStreams: true });
      const blob = createPdfBlob(bytes);
      setResult({ url: urls.create(blob), size: blob.size });
      setStatus("PDFs merged. Your file is ready to download.");
    } catch (cause) {
      setError(
        getErrorMessage(
          cause,
          "Could not merge these PDFs. A file may be damaged or password-protected.",
        ),
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ToolCard>
      <PdfDropzone multiple disabled={processing} onFiles={chooseFiles} />
      <ToolError>{input.error || error}</ToolError>
      {input.files.length > 0 ? (
        <section className="mt-5 space-y-3" aria-label="PDF merge order">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-100">
              Files to merge ({input.files.length})
            </h2>
            <p className="text-xs text-zinc-500">Use arrows to change the order.</p>
          </div>
          {input.files.map((file, index) => (
            <article
              key={`${file.name}-${file.lastModified}-${index}`}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
            >
              <FileText aria-hidden="true" size={19} className="shrink-0 text-rose-300" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-200">
                  {index + 1}. {file.name}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {formatPdfBytes(file.size)}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => moveFile(index, -1)}
                  disabled={processing || index === 0}
                  aria-label={`Move ${file.name} up`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-35"
                >
                  <ArrowUp aria-hidden="true" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => moveFile(index, 1)}
                  disabled={processing || index === input.files.length - 1}
                  aria-label={`Move ${file.name} down`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-35"
                >
                  <ArrowDown aria-hidden="true" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={processing}
                  aria-label={`Remove ${file.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-rose-400/30 hover:text-rose-300 disabled:opacity-35"
                >
                  <X aria-hidden="true" size={15} />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="mt-4 text-sm text-zinc-500">
          Add two or more PDFs. The order above determines the merged page order.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton
          onClick={mergePdfs}
          disabled={input.files.length < 2 || processing}
        >
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Merging PDFs…" : "Merge PDFs"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear files
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {result && (
        <section className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">Your merged PDF is ready</h2>
          <p className="mt-2 text-sm text-zinc-400">{formatPdfBytes(result.size)}</p>
          <div className="mt-4">
            <PdfDownload href={result.url} fileName="toolbox-india-merged.pdf">
              Download merged PDF
            </PdfDownload>
          </div>
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Up to 20 PDFs and 100 MB total. Large files use browser memory while
        processing.
      </p>
    </ToolCard>
  );
}

export function PdfSplitter() {
  const input = usePdfInput();
  const urls = usePdfObjectUrls();
  const [ranges, setRanges] = useState("1");
  const [result, setResult] = useState<PdfResult | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);
  const file = input.file;

  function chooseFiles(files: File[]) {
    urls.clear();
    setResult(null);
    setError("");
    setStatus("");
    setRanges("1");
    input.selectFiles(files);
  }

  function clear() {
    input.clearFiles();
    urls.clear();
    setResult(null);
    setRanges("1");
    setError("");
    setStatus("");
  }

  async function extractPages() {
    if (!file || input.pageCount === null) return;
    setProcessing(true);
    setError("");
    setStatus("Preparing selected pages…");
    urls.clear();
    setResult(null);
    try {
      const selectedPages = parsePdfPageRanges(ranges, input.pageCount);
      const { PDFDocument } = await import("pdf-lib");
      const source = await PDFDocument.load(await file.arrayBuffer());
      const output = await PDFDocument.create();
      const pages = await output.copyPages(
        source,
        selectedPages.map((page) => page - 1),
      );
      pages.forEach((page) => output.addPage(page));
      const bytes = await output.save({ useObjectStreams: true });
      const blob = createPdfBlob(bytes);
      setResult({ url: urls.create(blob), size: blob.size });
      setStatus(`${selectedPages.length} page${selectedPages.length === 1 ? "" : "s"} extracted.`);
    } catch (cause) {
      setError(
        getErrorMessage(
          cause,
          "Could not extract these pages. Check the PDF and page ranges.",
        ),
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ToolCard>
      <PdfDropzone disabled={processing} onFiles={chooseFiles} />
      <ToolError>{input.error || error}</ToolError>
      {file && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="truncate text-sm font-medium text-zinc-200">{file.name}</p>
          <p className="mt-1 text-xs text-zinc-500">{formatPdfBytes(file.size)}</p>
          <PageCount count={input.pageCount} loading={input.readingPages} />
        </div>
      )}
      <div className="mt-5">
        <ToolField
          label="Pages to extract"
          value={ranges}
          onChange={(event) => {
            setRanges(event.currentTarget.value);
            setResult(null);
            urls.clear();
          }}
          placeholder="For example: 1-3, 5, 8-10"
          hint="Use commas for multiple ranges. Repeated pages are included once, in the order entered."
          disabled={!file || processing}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton
          onClick={extractPages}
          disabled={!file || input.pageCount === null || processing}
        >
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Extracting pages…" : "Extract pages"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear PDF
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {result && file && (
        <section className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">Extracted PDF is ready</h2>
          <p className="mt-2 text-sm text-zinc-400">{formatPdfBytes(result.size)}</p>
          <div className="mt-4">
            <PdfDownload
              href={result.url}
              fileName={`${getPdfBaseName(file.name)}-pages.pdf`}
            >
              Download extracted PDF
            </PdfDownload>
          </div>
        </section>
      )}
    </ToolCard>
  );
}

export function PdfToImage() {
  const input = usePdfInput();
  const urls = usePdfObjectUrls();
  const [pageSelection, setPageSelection] = useState<"all" | "single">("all");
  const [selectedPageNumber, setSelectedPageNumber] = useState("1");
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/png");
  const [dpi, setDpi] = useState("150");
  const [quality, setQuality] = useState("90");
  const [images, setImages] = useState<ImageResult[]>([]);
  const [zipUrl, setZipUrl] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);
  const file = input.file;

  function clearResults() {
    urls.clear();
    setImages([]);
    setZipUrl("");
  }

  function chooseFiles(files: File[]) {
    clearResults();
    setError("");
    setStatus("");
    setPageSelection("all");
    setSelectedPageNumber("1");
    input.selectFiles(files);
  }

  function clear() {
    input.clearFiles();
    clearResults();
    setError("");
    setStatus("");
    setPageSelection("all");
    setSelectedPageNumber("1");
  }

  async function convertPages() {
    if (!file || input.pageCount === null) return;
    const pageNumber = Number(selectedPageNumber);
    if (
      pageSelection === "single" &&
      (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > input.pageCount)
    ) {
      setError(`Choose a page between 1 and ${input.pageCount}.`);
      return;
    }
    const pages =
      pageSelection === "all"
        ? Array.from({ length: input.pageCount }, (_, index) => index + 1)
        : [pageNumber];
    if (pages.length > MAX_IMAGE_PAGES) {
      setError(`Convert up to ${MAX_IMAGE_PAGES} pages at a time. Choose one page or a smaller PDF.`);
      return;
    }
    setProcessing(true);
    setError("");
    setStatus("Opening PDF…");
    clearResults();
    let documentProxy;
    try {
      documentProxy = await openPdfJsDocument(file);
      const extension = format === "image/jpeg" ? "jpg" : "png";
      const generated: ImageResult[] = [];
      for (let index = 0; index < pages.length; index += 1) {
        const pageNumber = pages[index];
        setStatus(`Rendering page ${pageNumber} (${index + 1} of ${pages.length})…`);
        const page = await documentProxy.getPage(pageNumber);
        const blob = await renderPdfPage(
          page,
          Number(dpi) / 72,
          format,
          Number(quality) / 100,
        );
        generated.push({
          url: urls.create(blob),
          name: `${getPdfBaseName(file.name)}-page-${pageNumber}.${extension}`,
          blob,
        });
        page.cleanup();
      }
      setImages(generated);
      setStatus(
        `${generated.length} image${generated.length === 1 ? "" : "s"} created at ${dpi} DPI.`,
      );
    } catch (cause) {
      clearResults();
      setError(
        getErrorMessage(
          cause,
          "Could not convert this PDF. Try a lower resolution or a smaller file.",
        ),
      );
      setStatus("");
    } finally {
      if (documentProxy) await documentProxy.destroy();
      setProcessing(false);
    }
  }

  async function downloadZip() {
    if (images.length < 2) return;
    setError("");
    setStatus("Preparing ZIP download…");
    try {
      const { zipSync } = await import("fflate");
      const entries: Record<string, Uint8Array> = {};
      for (const image of images) {
        entries[image.name] = new Uint8Array(await image.blob.arrayBuffer());
      }
      const archive = zipSync(entries, { level: 6 });
      const archiveBlob = new Blob([archive], { type: "application/zip" });
      setZipUrl(urls.create(archiveBlob));
      setStatus("ZIP archive is ready to download.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not create the ZIP archive."));
      setStatus("");
    }
  }

  return (
    <ToolCard>
      <PdfDropzone disabled={processing} onFiles={chooseFiles} />
      <ToolError>{input.error || error}</ToolError>
      {file && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="truncate text-sm font-medium text-zinc-200">{file.name}</p>
          <p className="mt-1 text-xs text-zinc-500">{formatPdfBytes(file.size)}</p>
          <PageCount count={input.pageCount} loading={input.readingPages} />
        </div>
      )}
      {file && input.pageCount !== null && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Pages"
            value={pageSelection}
            onChange={(value) => setPageSelection(value as "all" | "single")}
            disabled={processing}
            options={[
              { value: "all", label: `All pages (${input.pageCount})` },
              { value: "single", label: "One page" },
            ]}
          />
          {pageSelection === "single" && (
            <ToolField
              label="Page number"
              type="number"
              min={1}
              max={input.pageCount}
              value={selectedPageNumber}
              onChange={(event) => setSelectedPageNumber(event.currentTarget.value)}
              disabled={processing}
            />
          )}
          <SelectField
            label="Image format"
            value={format}
            onChange={(value) => setFormat(value as "image/jpeg" | "image/png")}
            disabled={processing}
            options={[
              { value: "image/png", label: "PNG (lossless)" },
              { value: "image/jpeg", label: "JPG (smaller files)" },
            ]}
          />
          <SelectField
            label="Resolution"
            value={dpi}
            onChange={setDpi}
            disabled={processing}
            options={[
              { value: "96", label: "96 DPI · smaller" },
              { value: "150", label: "150 DPI · balanced" },
              { value: "200", label: "200 DPI · higher detail" },
            ]}
          />
          {format === "image/jpeg" && (
            <SelectField
              label="JPG quality"
              value={quality}
              onChange={setQuality}
              disabled={processing}
              options={[
                { value: "75", label: "75% · smaller" },
                { value: "90", label: "90% · balanced" },
                { value: "95", label: "95% · higher quality" },
              ]}
            />
          )}
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton
          onClick={convertPages}
          disabled={!file || input.pageCount === null || processing}
        >
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Converting pages…" : "Convert to images"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear PDF
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {images.length > 0 && (
        <section className="mt-5 space-y-4" aria-label="Converted PDF pages">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              Converted images ({images.length})
            </h2>
            {images.length > 1 && (
              <ToolButton variant="secondary" onClick={downloadZip} disabled={processing}>
                <Archive aria-hidden="true" size={15} />
                {zipUrl ? "Prepare ZIP download" : "Download all as ZIP"}
              </ToolButton>
            )}
          </div>
          {zipUrl && (
            <PdfDownload
              href={zipUrl}
              fileName={`${getPdfBaseName(file?.name ?? "document")}-images.zip`}
            >
              Download ZIP
            </PdfDownload>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {images.map((image) => (
              <article
                key={image.name}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
              >
                <div className="relative h-48 overflow-hidden rounded-lg bg-[#111113]">
                  <Image
                    src={image.url}
                    alt={`Preview of ${image.name}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-3 flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-200">
                      {image.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {formatPdfBytes(image.blob.size)}
                    </p>
                  </div>
                  <PdfDownload href={image.url} fileName={image.name}>
                    Download
                  </PdfDownload>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Convert at most {MAX_IMAGE_PAGES} pages per batch. Very large pages may
        need a lower resolution; browser memory limits vary by device.
      </p>
    </ToolCard>
  );
}

export function PdfCompressor() {
  const input = usePdfInput();
  const urls = usePdfObjectUrls();
  const [result, setResult] = useState<{
    url: string;
    originalSize: number;
    outputSize: number;
    reduced: boolean;
    reduction: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);
  const file = input.file;

  function chooseFiles(files: File[]) {
    urls.clear();
    setResult(null);
    setError("");
    setStatus("");
    input.selectFiles(files);
  }

  function clear() {
    input.clearFiles();
    urls.clear();
    setResult(null);
    setError("");
    setStatus("");
  }

  async function compressPdf() {
    if (!file) return;
    setProcessing(true);
    setError("");
    setStatus("Analyzing and safely rewriting PDF structures…");
    urls.clear();
    setResult(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const document = await PDFDocument.load(await file.arrayBuffer());
      const candidate = await document.save({ useObjectStreams: true });
      const compressedBlob =
        candidate.byteLength < file.size
          ? createPdfBlob(candidate)
          : file;
      const outputSize = compressedBlob.size;
      const reduced = outputSize < file.size;
      const reduction = reduced
        ? ((file.size - outputSize) / file.size) * 100
        : 0;
      setResult({
        url: urls.create(compressedBlob),
        originalSize: file.size,
        outputSize,
        reduced,
        reduction,
      });
      setStatus(
        reduced
          ? `Reduced by ${reduction.toFixed(1)}%.`
          : "No safe size reduction was possible; the original PDF is unchanged.",
      );
    } catch (cause) {
      setError(
        getErrorMessage(
          cause,
          "Could not process this PDF. It may be damaged or password-protected.",
        ),
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ToolCard>
      <PdfDropzone disabled={processing} onFiles={chooseFiles} />
      <ToolError>{input.error || error}</ToolError>
      {file && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="truncate text-sm font-medium text-zinc-200">{file.name}</p>
          <p className="mt-1 text-xs text-zinc-500">
            Original: {formatPdfBytes(file.size)}
          </p>
          <PageCount count={input.pageCount} loading={input.readingPages} />
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={compressPdf} disabled={!file || processing}>
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Processing PDF…" : "Compress PDF"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear PDF
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {result && file && (
        <section
          className={`mt-5 rounded-xl border p-4 ${
            result.reduced
              ? "border-emerald-400/20 bg-emerald-400/[0.04]"
              : "border-amber-400/20 bg-amber-400/[0.04]"
          }`}
        >
          <h2 className="text-sm font-semibold text-zinc-100">
            {result.reduced ? "PDF size reduced" : "No size reduction"}
          </h2>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-zinc-500">Original size</dt>
              <dd className="mt-1 text-zinc-200">{formatPdfBytes(result.originalSize)}</dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500">Output size</dt>
              <dd className="mt-1 text-zinc-200">{formatPdfBytes(result.outputSize)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-zinc-400">
            {result.reduced
              ? `${result.reduction.toFixed(1)}% smaller.`
                  : `0.0% reduction. This PDF is already compact or mostly contains compressed images. No content was degraded; the original is available unchanged.`}
          </p>
          <div className="mt-4">
            <PdfDownload
              href={result.url}
              fileName={`${getPdfBaseName(file.name)}-compressed.pdf`}
            >
              {result.reduced ? "Download compressed PDF" : "Download unchanged PDF"}
            </PdfDownload>
          </div>
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        This browser-only compressor safely rewrites PDF structure and uses
        object streams; it does not re-encode images or rasterize pages.
        Reductions depend on the source PDF. One file up to 100 MB per operation.
      </p>
    </ToolCard>
  );
}

export function PdfRotator() {
  const input = usePdfInput();
  const urls = usePdfObjectUrls();
  const {
    create: createPreviewUrl,
    clear: clearPreviewUrls,
  } = usePdfObjectUrls();
  const [selectedPage, setSelectedPage] = useState("1");
  const [selectedRotation, setSelectedRotation] = useState<Rotation>(90);
  const [allRotation, setAllRotation] = useState<Rotation | null>(null);
  const [pageRotations, setPageRotations] = useState<Record<number, Rotation>>({});
  const [result, setResult] = useState<PdfResult | null>(null);
  const [thumbnails, setThumbnails] = useState<{ page: number; url: string }[]>([]);
  const [previewError, setPreviewError] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);
  const file = input.file;

  useEffect(() => {
    clearPreviewUrls();
    setThumbnails([]);
    setPreviewError("");
    if (!file || input.pageCount === null) return;
    let active = true;
    let documentProxy: Awaited<ReturnType<typeof openPdfJsDocument>> | undefined;
    let disposed = false;
    const disposeDocument = () => {
      if (!documentProxy || disposed) return Promise.resolve();
      disposed = true;
      return documentProxy.destroy();
    };
    void (async () => {
      try {
        documentProxy = await openPdfJsDocument(file);
        const previewCount = Math.min(documentProxy.numPages, 6);
        const nextThumbnails: { page: number; url: string }[] = [];
        for (let pageNumber = 1; pageNumber <= previewCount; pageNumber += 1) {
          const page = await documentProxy.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 });
          const scale = Math.min(0.3, 1000 / Math.max(viewport.width, viewport.height));
          const blob = await renderPdfPage(page, scale, "image/png");
          page.cleanup();
          if (!active) return;
          nextThumbnails.push({
            page: pageNumber,
            url: createPreviewUrl(blob),
          });
          setThumbnails([...nextThumbnails]);
        }
      } catch {
        if (active) setPreviewError("Page previews are unavailable for this PDF.");
      } finally {
        await disposeDocument();
      }
    })();
    return () => {
      active = false;
      clearPreviewUrls();
      void disposeDocument();
    };
  }, [clearPreviewUrls, createPreviewUrl, file, input.pageCount]);

  function clearResult() {
    urls.clear();
    setResult(null);
  }

  function chooseFiles(files: File[]) {
    clearResult();
    setError("");
    setStatus("");
    setPageRotations({});
    setAllRotation(null);
    setSelectedPage("1");
    input.selectFiles(files);
  }

  function clear() {
    input.clearFiles();
    clearResult();
    setPageRotations({});
    setAllRotation(null);
    setSelectedPage("1");
    setError("");
    setStatus("");
  }

  function applyRotationToPage() {
    const pageNumber = Number(selectedPage);
    if (!input.pageCount || pageNumber < 1 || pageNumber > input.pageCount) {
      setError(`Choose a page between 1 and ${input.pageCount ?? 1}.`);
      return;
    }
    setPageRotations((current) => {
      const next = { ...current };
      if (selectedRotation === (allRotation ?? 0)) {
        delete next[pageNumber];
      } else {
        next[pageNumber] = selectedRotation;
      }
      return next;
    });
    clearResult();
    setError("");
  }

  function applyRotationToAll() {
    if (!input.pageCount) return;
    setAllRotation(selectedRotation === 0 ? null : selectedRotation);
    setPageRotations({});
    clearResult();
    setError("");
  }

  async function rotatePdf() {
    if (!file || input.pageCount === null) return;
    if (
      allRotation === null &&
      !Object.values(pageRotations).some((rotation) => rotation !== 0)
    ) {
      setError("Choose a rotation for at least one page.");
      return;
    }
    setProcessing(true);
    setError("");
    setStatus("Applying page rotations…");
    clearResult();
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const document = await PDFDocument.load(await file.arrayBuffer());
      const pages = document.getPages();
      for (let index = 0; index < pages.length; index += 1) {
        const rotation = pageRotations[index + 1] ?? allRotation ?? 0;
        if (rotation !== 0) {
          const current = pages[index].getRotation().angle;
          pages[index].setRotation(degrees((current + rotation) % 360));
        }
        if ((index + 1) % 25 === 0 || index === pages.length - 1) {
          setStatus(`Processing page ${index + 1} of ${pages.length}…`);
        }
      }
      const bytes = await document.save({ useObjectStreams: true });
      const blob = createPdfBlob(bytes);
      setResult({ url: urls.create(blob), size: blob.size });
      setStatus("Rotated PDF is ready to download.");
    } catch (cause) {
      setError(
        getErrorMessage(
          cause,
          "Could not rotate this PDF. It may be damaged or password-protected.",
        ),
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  const changedPages = Object.entries(pageRotations)
    .filter(([, rotation]) => rotation !== (allRotation ?? 0))
    .sort(([first], [second]) => Number(first) - Number(second));

  return (
    <ToolCard>
      <PdfDropzone disabled={processing} onFiles={chooseFiles} />
      <ToolError>{input.error || error}</ToolError>
      {file && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="truncate text-sm font-medium text-zinc-200">{file.name}</p>
          <p className="mt-1 text-xs text-zinc-500">{formatPdfBytes(file.size)}</p>
          <PageCount count={input.pageCount} loading={input.readingPages} />
        </div>
      )}
      {file && input.pageCount !== null && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <ToolField
              label="Page number"
              type="number"
              min={1}
              max={input.pageCount}
              value={selectedPage}
              onChange={(event) => setSelectedPage(event.currentTarget.value)}
              disabled={processing}
            />
            <SelectField
              label="Rotation"
              value={String(selectedRotation)}
              onChange={(value) => setSelectedRotation(Number(value) as Rotation)}
              disabled={processing}
              options={rotationOptions
                .map((rotation) => ({
                  value: String(rotation),
                  label:
                    rotation === 0
                      ? "0° · original orientation"
                      : `${rotation}° clockwise`,
                }))}
            />
            <ToolButton onClick={applyRotationToPage} disabled={processing}>
              <RotateCw aria-hidden="true" size={15} />
              Set page
            </ToolButton>
          </div>
          <div className="mt-3">
            <ToolButton
              variant="secondary"
              onClick={applyRotationToAll}
              disabled={processing}
            >
              <RotateCw aria-hidden="true" size={15} />
              Set {selectedRotation}° on all {input.pageCount} pages
            </ToolButton>
          </div>
          {allRotation !== null && (
            <p className="mt-3 text-xs text-violet-200">
              All pages set to {allRotation}° clockwise.
            </p>
          )}
          {changedPages.length > 0 && (
            <section className="mt-5 space-y-2" aria-label="Page rotation settings">
              <h2 className="text-sm font-semibold text-zinc-100">
                Page-specific settings ({changedPages.length})
              </h2>
              {changedPages.map(([page, rotation]) => (
                <div
                  key={page}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5"
                >
                  <span className="text-sm text-zinc-300">
                    Page {page}:{" "}
                    {rotation === 0
                      ? "original orientation"
                      : `${rotation}° clockwise`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPageRotations((current) => {
                        const next = { ...current };
                        delete next[Number(page)];
                        return next;
                      });
                      clearResult();
                    }}
                    disabled={processing}
                    aria-label={`Remove rotation from page ${page}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
                  >
                    <X aria-hidden="true" size={15} />
                  </button>
                </div>
              ))}
            </section>
          )}
          {thumbnails.length > 0 && (
            <section className="mt-5" aria-label="PDF page previews">
              <h2 className="text-sm font-semibold text-zinc-100">Page previews</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {thumbnails.map(({ page, url }) => (
                  <div
                    key={page}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2"
                  >
                    <div className="relative h-36 overflow-hidden rounded-lg bg-[#111113]">
                      <Image
                        src={url}
                        alt={`Preview of page ${page}`}
                        fill
                        unoptimized
                        sizes="180px"
                        className="object-contain"
                      />
                    </div>
                    <p className="mt-2 text-center text-xs text-zinc-400">
                      Page {page}
                    </p>
                  </div>
                ))}
              </div>
              {input.pageCount > 6 && (
                <p className="mt-2 text-xs text-zinc-500">
                  Showing the first 6 of {input.pageCount} pages.
                </p>
              )}
            </section>
          )}
          {previewError && (
            <p className="mt-3 text-xs text-zinc-500">{previewError}</p>
          )}
        </>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton
          onClick={rotatePdf}
          disabled={!file || input.pageCount === null || processing}
        >
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Rotating pages…" : "Create rotated PDF"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear PDF
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>
      {result && file && (
        <section className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">Rotated PDF is ready</h2>
          <p className="mt-2 text-sm text-zinc-400">{formatPdfBytes(result.size)}</p>
          <div className="mt-4">
            <PdfDownload
              href={result.url}
              fileName={`${getPdfBaseName(file.name)}-rotated.pdf`}
            >
              Download rotated PDF
            </PdfDownload>
          </div>
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Rotations are clockwise. Previews show the first 6 pages. Files up to
        100 MB are processed locally; browser memory limits vary by device.
      </p>
    </ToolCard>
  );
}
