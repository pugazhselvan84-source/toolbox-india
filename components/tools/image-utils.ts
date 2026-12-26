export type ImageKind = "jpg" | "png" | "webp";
export type OutputImageType = "image/jpeg" | "image/png" | "image/webp";
export type ImageDimensions = { width: number; height: number };

const MIME_TO_KIND: Record<string, ImageKind> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const EXTENSION_TO_KIND: Record<string, ImageKind> = {
  jpg: "jpg",
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

export const MAX_IMAGE_PIXELS = 40_000_000;

export function getImageKind(file: File): ImageKind | null {
  const mimeKind = MIME_TO_KIND[file.type.toLowerCase()];
  if (mimeKind) return mimeKind;
  if (file.type && file.type !== "application/octet-stream") return null;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TO_KIND[extension] ?? null;
}

async function decodeImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("This image has no readable dimensions.");
    }
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function validateDimensions(width: number, height: number): void {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  ) {
    throw new Error("Image dimensions must be whole numbers greater than zero.");
  }
  if (width > 16_384 || height > 16_384) {
    throw new Error("Image dimensions cannot exceed 16,384 pixels on either side.");
  }
  if (width * height > MAX_IMAGE_PIXELS) {
    throw new Error(
      "This image is too large to process safely in the browser (maximum 40 megapixels).",
    );
  }
}

export async function getImageDimensions(file: File): Promise<ImageDimensions> {
  const image = await decodeImage(file);
  const dimensions = { width: image.naturalWidth, height: image.naturalHeight };
  validateDimensions(dimensions.width, dimensions.height);
  return dimensions;
}

export async function renderImage(
  file: File,
  outputType: OutputImageType,
  quality: number,
  dimensions?: ImageDimensions,
): Promise<Blob> {
  const image = await decodeImage(file);
  validateDimensions(image.naturalWidth, image.naturalHeight);
  const width = dimensions?.width ?? image.naturalWidth;
  const height = dimensions?.height ?? image.naturalHeight;
  validateDimensions(width, height);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Your browser could not prepare the image for conversion.");
  }
  if (outputType === "image/jpeg") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(
      resolve,
      outputType,
      outputType === "image/png" ? undefined : Math.min(1, Math.max(0, quality)),
    ),
  );
  if (!blob) {
    throw new Error("Your browser could not create the converted image.");
  }
  if (blob.type !== outputType) {
    throw new Error(
      `Your browser does not support ${outputType.replace("image/", "").toUpperCase()} output.`,
    );
  }
  return blob;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes / 1024;
  let unit = units[0];
  for (let index = 1; size >= 1024 && index < units.length; index += 1) {
    size /= 1024;
    unit = units[index];
  }
  return `${size.toFixed(size >= 10 ? 1 : 2)} ${unit}`;
}

export function outputExtension(type: OutputImageType): string {
  return type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : "png";
}

export function baseFileName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "") || "image";
}
