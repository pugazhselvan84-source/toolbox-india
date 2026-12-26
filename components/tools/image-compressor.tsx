"use client";

import { useState } from "react";
import { RotateCcw, Zap } from "lucide-react";
import {
  ImageDownload,
  ImageDropzone,
  ImagePreview,
  useBlobUrls,
} from "@/components/tools/image-tool-ui";
import {
  baseFileName,
  formatBytes,
  outputExtension,
  renderImage,
  type OutputImageType,
} from "@/components/tools/image-utils";
import { useLocalImages } from "@/components/tools/use-local-images";
import {
  ToolButton,
  ToolCard,
  ToolError,
} from "@/components/tools/tool-ui";

type CompressionResult = {
  url: string;
  blob: Blob;
  fileName: string;
  originalSize: number;
};

const acceptedKinds = ["jpg", "png", "webp"] as const;

export function ImageCompressor() {
  const {
    images,
    error: fileError,
    setError: setFileError,
    selectFiles,
    clearImages,
  } = useLocalImages();
  const { createBlobUrl, clearBlobUrls } = useBlobUrls();
  const [quality, setQuality] = useState(82);
  const [outputType, setOutputType] = useState<OutputImageType>("image/webp");
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  function chooseFiles(files: File[]) {
    clearBlobUrls();
    setResult(null);
    setError("");
    setStatus("");
    selectFiles(files, acceptedKinds, false);
  }

  function clear() {
    clearImages();
    clearBlobUrls();
    setResult(null);
    setError("");
    setStatus("");
    setQuality(82);
    setOutputType("image/webp");
  }

  function changeQuality(value: number) {
    setQuality(value);
    clearBlobUrls();
    setResult(null);
    setStatus("");
  }

  function changeOutputType(value: OutputImageType) {
    setOutputType(value);
    clearBlobUrls();
    setResult(null);
    setStatus("");
  }

  async function compress() {
    const image = images[0];
    if (!image) {
      setFileError("Choose an image before compressing.");
      return;
    }
    setProcessing(true);
    setError("");
    setStatus("Compressing image in your browser…");
    clearBlobUrls();
    setResult(null);
    try {
      const blob = await renderImage(image.file, outputType, quality / 100);
      const extension = outputExtension(outputType);
      setResult({
        url: createBlobUrl(blob),
        blob,
        fileName: `${baseFileName(image.file.name)}-compressed.${extension}`,
        originalSize: image.file.size,
      });
      setStatus("Compression complete. Your image is ready to download.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not compress this image.",
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  const reduction = result
    ? ((result.originalSize - result.blob.size) / result.originalSize) * 100
    : 0;

  return (
    <ToolCard>
      <ImageDropzone
        accept="image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp"
        formats="JPG, JPEG, PNG and WebP"
        disabled={processing}
        onFiles={chooseFiles}
      />
      {images[0] && (
        <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="truncate text-sm font-medium text-zinc-200">{images[0].file.name}</p>
          <p className="mt-1 text-xs text-zinc-500">
            Original size: {formatBytes(images[0].file.size)}
          </p>
        </div>
      )}
      <ToolError>{fileError || error}</ToolError>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="compress-format" className="mb-2 block text-sm font-medium text-zinc-200">
            Output format
          </label>
          <select
            id="compress-format"
            value={outputType}
            disabled={processing}
            onChange={(event) => changeOutputType(event.target.value as OutputImageType)}
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          >
            <option value="image/webp">WebP (recommended)</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG (lossless)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="compress-quality"
            className="mb-2 flex items-center justify-between text-sm font-medium text-zinc-200"
          >
            <span>Quality</span>
            <span className="text-xs text-zinc-400">{quality}%</span>
          </label>
          <input
            id="compress-quality"
            type="range"
            min="20"
            max="100"
            step="1"
            value={quality}
            disabled={processing || outputType === "image/png"}
            onChange={(event) => changeQuality(Number(event.target.value))}
            className="h-12 w-full accent-violet-400 disabled:opacity-40"
          />
          <p className="mt-1 text-xs text-zinc-500">
            {outputType === "image/png"
              ? "PNG is lossless; quality applies to JPG and WebP."
              : outputType === "image/jpeg"
                ? "Lower quality usually creates a smaller file. Transparent areas become white in JPG."
                : "Lower quality usually creates a smaller file."}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={compress} disabled={!images.length || processing}>
          <Zap aria-hidden="true" size={16} />
          {processing ? "Compressing…" : "Compress image"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Reset
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>

      {result && (
        <section className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">Compressed preview</h2>
          <div className="mt-3">
            <ImagePreview src={result.url} alt="Compressed image preview" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ["Original", formatBytes(result.originalSize)],
              ["Compressed", formatBytes(result.blob.size)],
              [
                "Size reduction",
                `${reduction.toFixed(1)}%`,
              ],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/[0.07] p-3">
                <p className="text-xs text-zinc-500">{label}</p>
                <p className="mt-1 text-sm font-semibold text-zinc-100">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            {reduction > 0
              ? "The output is smaller than the original."
              : reduction < 0
                ? `The output is ${Math.abs(reduction).toFixed(1)}% larger than the original.`
                : "The output is the same size as the original."}
          </p>
          <ImageDownload href={result.url} fileName={result.fileName} />
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Choose WebP or JPG to apply lossy quality settings. PNG stays lossless.
        JPG fills transparent pixels with white. Your image is processed only
        on this device (maximum 40 megapixels).
      </p>
    </ToolCard>
  );
}
