import type { ImageLoaderProps } from "next/image";
import { optimizeCloudinary } from "./cloudinary";

export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    return optimizeCloudinary(src, width, quality);
  }
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}w=${width}&q=${quality ?? 75}`;
}

