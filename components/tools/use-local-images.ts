"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getImageKind,
  type ImageKind,
} from "@/components/tools/image-utils";

export type LocalImageFile = {
  file: File;
  url: string;
  kind: ImageKind;
};

export function useLocalImages() {
  const [images, setImages] = useState<LocalImageFile[]>([]);
  const [error, setError] = useState("");
  const activeUrls = useRef(new Set<string>());

  const clearImages = useCallback(() => {
    for (const url of activeUrls.current) URL.revokeObjectURL(url);
    activeUrls.current.clear();
    setImages([]);
    setError("");
  }, []);

  useEffect(
    () => () => {
      for (const url of activeUrls.current) URL.revokeObjectURL(url);
      activeUrls.current.clear();
    },
    [],
  );

  const selectFiles = useCallback(
    (
      selected: File[],
      allowedKinds: readonly ImageKind[],
      multiple: boolean,
    ): boolean => {
      if (selected.length === 0) return false;
      if (!multiple && selected.length > 1) {
        clearImages();
        setError("Choose one image at a time.");
        return false;
      }
      const invalidFiles = selected.filter((file) => {
        const kind = getImageKind(file);
        return !kind || !allowedKinds.includes(kind);
      });
      if (invalidFiles.length > 0) {
        const names = invalidFiles.map((file) => file.name).join(", ");
        clearImages();
        setError(`Unsupported file type: ${names}. Choose a supported image.`);
        return false;
      }

      const nextImages = selected.map((file) => {
        const kind = getImageKind(file);
        if (!kind) {
          throw new Error(`Could not identify the image format for ${file.name}.`);
        }
        const url = URL.createObjectURL(file);
        activeUrls.current.add(url);
        return { file, url, kind };
      });
      for (const url of activeUrls.current) {
        if (!nextImages.some((image) => image.url === url)) URL.revokeObjectURL(url);
      }
      activeUrls.current.clear();
      for (const image of nextImages) activeUrls.current.add(image.url);
      setImages(nextImages);
      setError("");
      return true;
    },
    [clearImages],
  );

  const removeImage = useCallback((url: string) => {
    URL.revokeObjectURL(url);
    activeUrls.current.delete(url);
    setImages((current) => current.filter((image) => image.url !== url));
  }, []);

  return {
    images,
    setImages,
    error,
    setError,
    selectFiles,
    clearImages,
    removeImage,
  };
}
