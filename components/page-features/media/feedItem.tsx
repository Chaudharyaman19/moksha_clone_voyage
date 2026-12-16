"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { PlatformMark } from "@/components/page-features/media-social/icons";
import type { MediaItem } from "@/lib/mediaFeed.core";

// Small pieces the Media View All pages share (/business-media, /moksha-in-the-newspapers, /audio-podcasts): their
// items come from Admin → Media Feed, so a picture or a language can be missing.

const PLATFORM_NAMES: Record<MediaItem["platform"], string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  linkedin: "LinkedIn",
  reddit: "Reddit",
  podcast: "Podcast",
  news: "News",
  web: "Website",
};

/** The outlet, channel or account that published it */
export const outletOf = (item: MediaItem) => item.sourceName || item.author || PLATFORM_NAMES[item.platform];

/** The words of a card's outside link: "Read on Aaj Tak", or "Read archived copy" when the original was removed */
export const openLabel = (item: MediaItem, verb: "Read" | "Watch" | "Listen") => (item.archived ? `${verb === "Read" ? "Read" : "Open"} archived copy` : `${verb} on ${outletOf(item)}`);

/** The item's language ("English" when the feed has none: a title in Latin letters) */
export const languageOf = (item: MediaItem) => item.language || "English";

/** The languages of a list, for its filter (most used first) */
export function languagesOf(items: MediaItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(languageOf(item), (counts.get(languageOf(item)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([lang]) => lang);
}

/** The item's picture filling its box, or (when missing / failed to load) its platform's mark on navy */
export function FeedThumb({
  item,
  sizes,
  className = "object-cover max-md:object-contain",
  priority = false,
  platform,
  markClass = "size-1/4 max-w-16",
  hasOverlay = false,
  fallback,
}: {
  item: MediaItem;
  sizes: string;
  className?: string;
  priority?: boolean;
  platform?: MediaItem["platform"];
  markClass?: string;
  hasOverlay?: boolean;
  fallback?: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = item.image;
  if (src && failedSrc !== src) {
    return (
      <Image
        key={src}
        src={src}
        alt={item.imageAlt || item.title}
        fill
        priority={priority}
        sizes={sizes}
        className={className}
        onError={() => setFailedSrc(src)}
      />
    );
  }
  if (fallback) return <>{fallback}</>;
  const resolvedPlatform = platform ?? (item.kind === "news" ? "news" : item.platform);
  if (hasOverlay) {
    return (
      <span className="absolute inset-0 bg-[#0A2A5E] text-white/60">
        <PlatformMark platform={resolvedPlatform} className="absolute bottom-2.5 left-2.5 size-5" />
      </span>
    );
  }
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-[#0A2A5E] text-white/90">
      <PlatformMark platform={resolvedPlatform} className={markClass} />
    </span>
  );
}
