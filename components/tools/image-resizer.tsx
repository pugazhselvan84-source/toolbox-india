"use client";

import { useState, type SyntheticEvent } from "react";
import { RotateCcw, Scaling } from "lucide-react";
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
  type ImageDimensions,
  type OutputImageType,
} from "@/components/tools/image-utils";
import { useLocalImages } from "@/components/tools/use-local-images";
import {
  ToolButton,
  ToolCard,
  ToolError,
  ToolField,
} from "@/components/tools/tool-ui";

type ResizeResult = {
  url: string;
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
};

const acceptedKinds = ["jpg", "png", "webp"] as const;

export function ImageResizer() {
  const {
    images,
    error: fileError,
    setError: setFileError,
    selectFiles,
    clearImages,
  } = useLocalImages();
  const { createBlobUrl, clearBlobUrls } = useBlobUrls();
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [keepRatio, setKeepRatio] = useState(true);
  const [quality, setQuality] = useState(90);
  const [outputType, setOutputType] = useState<OutputImageType>("image/jpeg");
  const [result, setResult] = useState<ResizeResult | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  function clearResult() {
    clearBlobUrls();
    setResult(null);
  }

  function chooseFiles(files: File[]) {
    clearResult();
    setDimensions(null);
    setWidth("");
    setHeight("");
    setError("");
    setStatus("");
    selectFiles(files, acceptedKinds, false);
  }

  function clear() {
    clearImages();
    clearResult();
    setDimensions(null);
    setWidth("");
    setHeight("");
    setKeepRatio(true);
    setQuality(90);
    setOutputType("image/jpeg");
    setError("");
    setStatus("");
  }

  function clearPreviousResult() {
    if (result) clearResult();
    setError("");
    setStatus("");
  }

  function handleOriginalLoad(event: SyntheticEvent<HTMLImageElement>) {
    const nextDimensions = {
      width: event.currentTarget.naturalWidth,
      height: event.currentTarget.naturalHeight,
    };
    setDimensions(nextDimensions);
    setWidth(String(nextDimensions.width));
    setHeight(String(nextDimensions.height));
  }

  function changeWidth(value: string) {
    setWidth(value);
    clearPreviousResult();
    const nextWidth = Number(value);
    if (keepRatio && dimensions && Number.isInteger(nextWidth) && nextWidth > 0) {
      setHeight(String(Math.max(1, Math.round((nextWidth * dimensions.height) / dimensions.width))));
    }
  }

  function changeHeight(value: string) {
    setHeight(value);
    clearPreviousResult();
    const nextHeight = Number(value);
    if (keepRatio && dimensions && Number.isInteger(nextHeight) && nextHeight > 0) {
      setWidth(String(Math.max(1, Math.round((nextHeight * dimensions.width) / dimensions.height))));
    }
  }

  async function resize() {
    const image = images[0];
    const outputWidth = Number(width);
    const outputHeight = Number(height);
    if (!image) {
      setFileError("Choose an image before resizing.");
      return;
    }
    if (
      !width.trim() ||
      !height.trim() ||
      !Number.isInteger(outputWidth) ||
      !Number.isInteger(outputHeight) ||
      outputWidth < 1 ||
      outputHeight < 1 ||
      outputWidth > 16_384 ||
      outputHeight > 16_384
    ) {
      setError("Enter whole-number width and height values between 1 and 16,384 pixels.");
      setResult(null);
      return;
    }
    if (outputWidth * outputHeight > 40_000_000) {
      setError("The requested size is too large to process safely (maximum 40 megapixels).");
      setResult(null);
      return;
    }

    setProcessing(true);
    setError("");
    setStatus("Resizing image in your browser…");
    clearResult();
    try {
      const blob = await renderImage(
        image.file,
        outputType,
        quality / 100,
        { width: outputWidth, height: outputHeight },
      );
      const extension = outputExtension(outputType);
      setResult({
        url: createBlobUrl(blob),
        blob,
        fileName: `${baseFileName(image.file.name)}-${outputWidth}x${outputHeight}.${extension}`,
        width: outputWidth,
        height: outputHeight,
      });
      setStatus("Resize complete. Your image is ready to download.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not resize this image.",
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ToolCard>
      <ImageDropzone
        accept="image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp"
        formats="JPG, JPEG, PNG and WebP"
        disabled={processing}
        onFiles={chooseFiles}
      />
      {images[0] && (
        <div className="mt-5">
          <p className="mb-2 truncate text-sm font-medium text-zinc-200">{images[0].file.name}</p>
          <ImagePreview
            src={images[0].url}
            alt="Original image preview"
            onLoad={handleOriginalLoad}
            onError={() => setError("This image could not be opened. Try another file.")}
          />
          <p className="mt-2 text-xs text-zinc-500">
            Original: {dimensions ? `${dimensions.width} × ${dimensions.height} px` : "Loading image…"}
            {" · "}
            {formatBytes(images[0].file.size)}
          </p>
        </div>
      )}
      <ToolError>{fileError || error}</ToolError>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <ToolField
          label="Width (px)"
          type="number"
          min="1"
          max="16384"
          step="1"
          inputMode="numeric"
          value={width}
          onChange={(event) => changeWidth(event.target.value)}
          disabled={!images.length || processing}
        />
        <ToolField
          label="Height (px)"
          type="number"
          min="1"
          max="16384"
          step="1"
          inputMode="numeric"
          value={height}
          onChange={(event) => changeHeight(event.target.value)}
          disabled={!images.length || processing}
        />
      </div>

      <label className="mt-4 flex items-center gap-2.5 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={keepRatio}
          disabled={!images.length || processing}
          onChange={(event) => {
            setKeepRatio(event.target.checked);
            clearPreviousResult();
            if (event.target.checked && dimensions && Number(width) > 0) {
              setHeight(String(Math.max(1, Math.round((Number(width) * dimensions.height) / dimensions.width))));
            }
          }}
          className="h-4 w-4 rounded border-white/20 bg-[#111113] accent-violet-400"
        />
        Maintain aspect ratio
      </label>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="resize-format" className="mb-2 block text-sm font-medium text-zinc-200">
            Output format
          </label>
          <select
            id="resize-format"
            value={outputType}
            disabled={processing}
            onChange={(event) => {
              setOutputType(event.target.value as OutputImageType);
              clearPreviousResult();
            }}
            className="h-12 w-full rounded-xl border border-white/10 bg-[#111113] px-3.5 text-sm text-white outline-none transition focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10"
          >
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="resize-quality"
            className="mb-2 flex items-center justify-between text-sm font-medium text-zinc-200"
          >
            <span>Quality</span>
            <span className="text-xs text-zinc-400">{quality}%</span>
          </label>
          <input
            id="resize-quality"
            type="range"
            min="20"
            max="100"
            value={quality}
            disabled={processing || outputType === "image/png"}
            onChange={(event) => {
              setQuality(Number(event.target.value));
              clearPreviousResult();
            }}
            className="h-12 w-full accent-violet-400 disabled:opacity-40"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={resize} disabled={!images.length || processing}>
          <Scaling aria-hidden="true" size={16} />
          {processing ? "Resizing…" : "Resize image"}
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
          <h2 className="text-sm font-semibold text-zinc-100">Resized preview</h2>
          <div className="mt-3">
            <ImagePreview src={result.url} alt="Resized image preview" />
          </div>
          <p className="mt-3 text-sm text-zinc-300">
            {result.width} × {result.height} px · {formatBytes(result.blob.size)}
          </p>
          <ImageDownload href={result.url} fileName={result.fileName} />
        </section>
      )}
      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Enter the output dimensions, choose a format, and resize. Maximum output
        is 40 megapixels. JPG fills transparent areas with white; image
        processing stays on your device.
      </p>
    </ToolCard>
  );
}
