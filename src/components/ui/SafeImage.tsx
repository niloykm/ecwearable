"use client";

import React, { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/cloudinary";

interface SafeImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

function isAllowedImageSrc(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "res.cloudinary.com" &&
      /^\/[^/]+\/image\/upload\//.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

export function SafeImage({
  src,
  fallbackSrc = DEFAULT_PRODUCT_IMAGE,
  alt,
  ...rest
}: SafeImageProps) {
  const sanitizedSrc = isAllowedImageSrc(src) ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(sanitizedSrc);

  useEffect(() => {
    setImgSrc(isAllowedImageSrc(src) ? src : fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...rest}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
