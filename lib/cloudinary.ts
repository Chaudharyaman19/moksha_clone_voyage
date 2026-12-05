// Adds Cloudinary delivery transforms (auto format/quality + max width) to CSS background images, which bypass next/image.
export function optimizeCloudinary(url: string, width: number, quality?: number): string {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  const [head, rest] = url.split(marker);
  if (!/^v\d+\//.test(rest)) return url; // already has transforms
  // 90–100 asked for "best quality": q_auto:best looks the same but is several times smaller than q_100 (~1 MB per photo)
  const q = !quality ? "q_auto" : quality >= 90 ? "q_auto:best" : `q_${quality}`;
  return `${head}${marker}f_auto,${q},w_${width}/${rest}`;
}

/**
 * For CSS background images and video posters, which skip next/image: a Cloudinary original
 * (often a 1–2 MB PNG) is fetched resized, as WebP/AVIF. Anything else is returned unchanged
 * (local /public images are made small by proxy.ts).
 */
export function cldBg<T>(url: T, width = 1920): T {
  return (typeof url === "string" ? optimizeCloudinary(url, width) : url) as T;
}

// Social crawlers (WhatsApp, Facebook, LinkedIn, X) want a real 1200x630 JPG/PNG. Cloudinary crops to that and converts webp covers to JPG.
export function toOgImage(url: string): string {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  const [head, rest] = url.split(marker);
  const file = rest.replace(/^(?:[^/]*,[^/]*\/)+/, ""); // drop any existing transform segment
  return `${head}${marker}f_jpg,q_auto,w_1200,h_630,c_fill,g_auto/${file.replace(/\.(webp|avif)$/i, ".jpg")}`;
}
