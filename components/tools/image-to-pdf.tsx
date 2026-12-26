"use client";

import { useState, type SyntheticEvent } from "react";
import { ArrowDown, ArrowUp, FileOutput, RotateCcw, X } from "lucide-react";
import {
  ImageDownload,
  ImageDropzone,
  ImagePreview,
  useBlobUrls,
} from "@/components/tools/image-tool-ui";
import {
  formatBytes,
  getImageDimensions,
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

type PdfResult = {
  url: string;
  size: number;
  pages: number;
};

type ImageInfo = {
  width: number;
  height: number;
};

const acceptedKinds = ["jpg", "png"] as const;
const PAGE_MARGIN_MM = 10;

export function ImageToPdfConverter() {
  const {
    images,
    setImages,
    error: fileError,
    selectFiles,
    clearImages,
    removeImage,
  } = useLocalImages();
  const { createBlobUrl, clearBlobUrls } = useBlobUrls();
  const [imageInfo, setImageInfo] = useState<Record<string, ImageInfo>>({});
  const [result, setResult] = useState<PdfResult | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  function clearPdf() {
    clearBlobUrls();
    setResult(null);
  }

  function chooseFiles(files: File[]) {
    clearPdf();
    setError("");
    setStatus("");
    setImageInfo({});
    selectFiles(files, acceptedKinds, true);
  }

  function clear() {
    clearImages();
    clearPdf();
    setImageInfo({});
    setError("");
    setStatus("");
  }

  function handleImageLoad(
    url: string,
    event: SyntheticEvent<HTMLImageElement>,
  ) {
    setImageInfo((current) => ({
      ...current,
      [url]: {
        width: event.currentTarget.naturalWidth,
        height: event.currentTarget.naturalHeight,
      },
    }));
  }

  function moveImage(index: number, offset: -1 | 1) {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];
    setImages(reordered);
    clearPdf();
  }

  function deleteImage(image: LocalImageFile) {
    removeImage(image.url);
    setImageInfo((current) => {
      const next = { ...current };
      delete next[image.url];
      return next;
    });
    clearPdf();
  }

  async function createPdf() {
    if (images.length === 0) {
      setError("Add at least one JPG or PNG image before creating a PDF.");
      return;
    }
    setProcessing(true);
    setError("");
    setStatus("Preparing your PDF…");
    clearPdf();

    try {
      const { jsPDF } = await import("jspdf");
      let pdf: InstanceType<typeof jsPDF> | null = null;

      for (let index = 0; index < images.length; index += 1) {
        const image = images[index];
        setStatus(`Adding image ${index + 1} of ${images.length}…`);
        const dimensions = await getImageDimensions(image.file);
        const orientation =
          dimensions.width > dimensions.height ? "landscape" : "portrait";
        if (index === 0) {
          pdf = new jsPDF({ orientation, unit: "mm", format: "a4" });
        } else {
          pdf?.addPage("a4", orientation);
        }
        if (!pdf) {
          throw new Error("Could not start the PDF document.");
        }

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const availableWidth = pageWidth - PAGE_MARGIN_MM * 2;
        const availableHeight = pageHeight - PAGE_MARGIN_MM * 2;
        const scale = Math.min(
          availableWidth / dimensions.width,
          availableHeight / dimensions.height,
        );
        const drawWidth = dimensions.width * scale;
        const drawHeight = dimensions.height * scale;
        const x = (pageWidth - drawWidth) / 2;
        const y = (pageHeight - drawHeight) / 2;
        const embeddedImage = await renderImage(
          image.file,
          image.kind === "jpg" ? "image/jpeg" : "image/png",
          0.95,
        );
        const bytes = new Uint8Array(await embeddedImage.arrayBuffer());
        pdf.addImage(
          bytes,
          image.kind === "jpg" ? "JPEG" : "PNG",
          x,
          y,
          drawWidth,
          drawHeight,
        );
      }

      if (!pdf) {
        throw new Error("Could not create the PDF. Please try again.");
      }
      const blob = pdf.output("blob");
      setResult({
        url: createBlobUrl(blob),
        size: blob.size,
        pages: images.length,
      });
      setStatus("PDF created. Download it when you’re ready.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not create this PDF.",
      );
      setStatus("");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <ToolCard>
      <ImageDropzone
        accept="image/jpeg,.jpg,.jpeg,image/png,.png"
        formats="JPG, JPEG and PNG"
        multiple
        disabled={processing}
        onFiles={chooseFiles}
      />
      <ToolError>{fileError || error}</ToolError>

      {images.length > 0 ? (
        <section className="mt-5 space-y-3" aria-label="Images in PDF order">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-100">
              Images in PDF ({images.length})
            </h2>
            <p className="text-xs text-zinc-500">Use arrows to change page order.</p>
          </div>
          {images.map((image, index) => (
            <article
              key={image.url}
              className="grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:grid-cols-[120px_1fr_auto] sm:items-center"
            >
              <ImagePreview
                src={image.url}
                alt={`Preview of ${image.file.name}`}
                onLoad={(event) => handleImageLoad(image.url, event)}
                onError={() =>
                  setError(`${image.file.name} could not be opened as an image.`)
                }
                heightClass="h-28"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-200">
                  {index + 1}. {image.file.name}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {imageInfo[image.url]
                    ? `${imageInfo[image.url].width} × ${imageInfo[image.url].height} px · `
                    : ""}
                  {formatBytes(image.file.size)}
                </p>
              </div>
              <div className="flex gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => moveImage(index, -1)}
                  disabled={processing || index === 0}
                  aria-label={`Move ${image.file.name} up`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-35"
                >
                  <ArrowUp aria-hidden="true" size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(index, 1)}
                  disabled={processing || index === images.length - 1}
                  aria-label={`Move ${image.file.name} down`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-35"
                >
                  <ArrowDown aria-hidden="true" size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteImage(image)}
                  disabled={processing}
                  aria-label={`Remove ${image.file.name}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-rose-400/30 hover:text-rose-300 disabled:opacity-35"
                >
                  <X aria-hidden="true" size={16} />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="mt-4 text-sm text-zinc-500">
          Add one or more images to enable PDF creation. Each image becomes a
          fitted page in the PDF.
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <ToolButton onClick={createPdf} disabled={!images.length || processing}>
          <FileOutput aria-hidden="true" size={16} />
          {processing ? "Creating PDF…" : "Create PDF"}
        </ToolButton>
        <ToolButton variant="secondary" onClick={clear} disabled={processing}>
          <RotateCcw aria-hidden="true" size={15} />
          Clear images
        </ToolButton>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-zinc-400">
        {status}
      </p>

      {result && (
        <section className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
          <h2 className="text-sm font-semibold text-zinc-100">Your PDF is ready</h2>
          <p className="mt-2 text-sm text-zinc-400">
            {result.pages} page{result.pages === 1 ? "" : "s"} · {formatBytes(result.size)} · A4
          </p>
          <div className="mt-4">
            <ImageDownload href={result.url} fileName="toolbox-india-images.pdf">
              Download PDF
            </ImageDownload>
          </div>
        </section>
      )}

      <p className="mt-5 text-xs leading-5 text-zinc-500">
        Each image gets its own A4 page, fitted without stretching. Reorder the
        list before creating your PDF. Images never leave this device. Images
        up to 40 megapixels are supported.
      </p>
    </ToolCard>
  );
}
