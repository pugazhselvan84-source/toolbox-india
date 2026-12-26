"use client";

import { useState } from "react";
import { RotateCcw, WandSparkles } from "lucide-react";
import {
  ImageDownload,
  ImageDropzone,
  ImagePreview,
  useBlobUrls,
} from "@/components/tools/image-tool-ui";
import {
  baseFileName,
  formatBytes,
  renderImage,
} from "@/components/tools/image-utils";
import {
  type LocalImageFile,
  useLocalImages,
} from "@/components/tools/use-local-images";
import {
  ToolButton,
  ToolCard,
  ToolError,
} from "@/components/tools/tool-ui";

type ConverterProps = {
  sourceKind: "jpg" | "png";
  outputType: "image/png" | "image/jpeg";
  title: string;
};

type ConversionResult = {
  source: LocalImageFile;
  url?: string;
  blob?: Blob;
  fileName: string;
  error?: string;
};

function ImageFormatConverter({
  sourceKind,
  outputType,
  title,
}: ConverterProps) {
  const {
    images,
    error: fileError,
    selectFiles,
    clearImages,
  } = useLocalImages();
  const { createBlobUrl, clearBlobUrls } = useBlobUrls();
  const [quality, setQuality] = useState(88);
  const [results, setResults] = useState<ConversionResult[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  function chooseFiles(files: File[]) {
    clearBlobUrls();
    setResults([]);
    setError("");
    setStatus("");
    selectFiles(files, [sourceKind], true);
  }

  function clear() {
    clearImages();
    clearBlobUrls();
    setResults([]);
    setError("");
    setStatus("");
    setQuality(88);
  }

  function changeQuality(value: number) {
    setQuality(value);
    clearBlobUrls();
    setResults([]);
    setStatus("");
  }

  async function convert() {
    if (images.length === 0) {
      setError("Choose at least one image before converting.");
      return;
    }
    clearBlobUrls();
    setResults([]);
    setError("");
    setProcessing(true);
    let convertedCount = 0;
    const nextResults: ConversionResult[] = [];
    try {
      for (let index = 0; index < images.length; index += 1) {
        const source = images[index];
        setStatus(`Converting image ${index + 1} of ${images.length}…`);
        try {
          const blob = await renderImage(
            source.file,
            outputType,
            quality / 100,
          );
          const extension = outputType === "image/jpeg" ? "jpg" : "png";
          nextResults.push({
            source,
            blob,
            url: createBlobUrl(blob),
            fileName: `${baseFileName(source.file.name)}.${extension}`,
          });
          convertedCount += 1;
        } catch (cause) {
          nextResults.push({
            source,
            fileName: `${baseFileName(source.file.name)}.${outputType === "image/jpeg" ? "jpg" : "png"}`,
            error:
              cause instanceof Error
                ? cause.message
                : `Could not convert ${source.file.name}.`,
          });
        }
        setResults([...nextResults]);
      }
      setStatus(
        convertedCount === images.length
          ? `${convertedCount} image${convertedCount === 1 ? "" : "s"} converted.`
          : `${convertedCount} of ${images.length} images converted. Check any file errors below.`,
      );
    } finally {
      setProcessing(false);
    }
  }

  const accept =
    sourceKind === "jpg"
      ? "image/jpeg,.jpg,.jpeg"
      : "image/png,.png";
  const formats = sourceKind === "jpg" ? "JPG and JPEG" : "PNG";
  const outputName = outputType === "image/jpeg" ? "JPG" : "PNG";

  return (
    <ToolCard>
      <ImageDropzone
        accept={accept}
        formats={formats}
        multiple
        disabled={processing}
        onFiles={chooseFiles}
      />
      {images.length > 0 && (
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-sm font-medium text-zinc-200">
            {images.length} image{images.length === 1 ? "" : "s"} selected
          </p>
          <ul className="mt-2 space-y-1">
            {images.map((image) => (
              <li
                key={image.url}
                className="flex justify-between gap-3 text-xs text-zinc-500"
              >
                <span className="truncate">{image.file.name}</span>
                <span className="shrink-0">{formatBytes(image.file.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ToolError>{fileError || error}</ToolError>

      {outputType === "image/jpeg" && (
        <div className="mt-5">
          <label
            htmlFor="png-to-jpg-quality"
            className="mb-2 flex items-center justify-between text-sm font-medium text-zinc-200"
          >
            <span>JPG quality</span>
            <span className="text-xs text-zinc-400">{quality}%</span>
          </label>
          <input
            id="png-to-jpg-quality"
            type="range"
            min="20"
            max="100"
            value={quality}
            disabled={processing}
            onChange={(event) => changeQuality(Number(event.target.value))}
            className="h-12 w-full accent-violet-400"
          />
          <p className="text-xs text-zinc-500">
            Transparent areas in PNG images are filled with white.
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={convert} disabled={!images.length || processing}>
          <WandSparkles aria-hidden="true" size={16} />
          {processing ? "Converting…" : `Convert to ${outputName}`}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear images
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>

      {results.length > 0 && (
        <section className="mt-5 space-y-4" aria-label={`${title} results`}>
          <h2 className="text-sm font-semibold text-zinc-100">Converted images</h2>
          {results.map((result, index) => (
            <article
              key={`${result.source.url}-${index}`}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
            >
              <h3 className="truncate text-sm font-medium text-zinc-200">
                {result.fileName}
              </h3>
              {result.error ? (
                <p role="alert" className="mt-2 text-sm text-rose-300">
                  {result.error}
                </p>
              ) : result.url && result.blob ? (
                <>
                  <div className="mt-3">
                    <ImagePreview
                      src={result.url}
                      alt={`${outputName} preview of ${result.source.file.name}`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    {formatBytes(result.source.file.size)} → {formatBytes(result.blob.size)}
                  </p>
                  <ImageDownload href={result.url} fileName={result.fileName}>
                    Download {outputName}
                  </ImageDownload>
                </>
              ) : null}
            </article>
          ))}
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Add one or more {formats} images, then convert. All processing happens
        locally in this browser. Images up to 40 megapixels are supported.
      </p>
    </ToolCard>
  );
}

export function JpgToPngConverter() {
  return (
    <ImageFormatConverter
      sourceKind="jpg"
      outputType="image/png"
      title="JPG to PNG Converter"
    />
  );
}

export function PngToJpgConverter() {
  return (
    <ImageFormatConverter
      sourceKind="png"
      outputType="image/jpeg"
      title="PNG to JPG Converter"
    />
  );
}
