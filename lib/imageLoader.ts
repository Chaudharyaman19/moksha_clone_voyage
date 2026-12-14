import type { ImageLoaderProps } from "next/image";
import { optimizeCloudinary } from "./cloudinary";

export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.includes("res.cloudinary.com") && src.includes("/image/upload/")) {
    return optimizeCloudinary(src, width, quality);
  }
  // External / signed CDN URLs must keep their exact query signature intact
  if (/^(https?:|data:|blob:)/i.test(src)) {
    return src;
  }
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}w=${width}&q=${quality ?? 75}`;
}

