// The Media Archive's feed: types and helpers with no React, used by the page on the server (lib/mediaFeed.server.ts)
// and in the browser (lib/mediaFeed.ts).

/** The Media page sections (Admin → Media Feed works out each item's, or the admin picks it) */
export const MEDIA_SECTIONS = ["social", "tv", "digital", "newspaper", "business", "radio", "podcast"] as const;
export type MediaSection = (typeof MEDIA_SECTIONS)[number];

export interface MediaItem {
  id: string;
  kind: "social" | "news";
  section: MediaSection;
  /** marked for /media's Featured Coverage */
  featured?: boolean;
  platform: "youtube" | "instagram" | "facebook" | "x" | "linkedin" | "reddit" | "podcast" | "news" | "web";
  format: "short" | "video" | "post" | "thread" | "article";
  /** the filter tabs it belongs to: short | youtube | x | community | official */
  tabs: string[];
  /** what "Read / Watch" opens: our counter (/media-feed/go/:id), which sends the visitor to the original, or to our
   *  saved copy when the original was removed */
  url: string;
  /** the original page (for showing / sharing; opening goes through `url`) */
  originalUrl: string;
  videoId?: string;
  /** a recording or a video uploaded in Admin → Media Feed (plays on this page) */
  mediaUrl?: string;
  mediaType?: "audio" | "video";
  /** the original page was removed: `url` is its archived copy (web.archive.org) */
  archived?: boolean;
  title: string;
  summary?: string;
  sourceName?: string;
  sourceUrl?: string;
  subtitle?: string;
  /** the account that posted it ("@hvgoenka") */
  author?: string;
  /** likes, comments, shares / reposts, views (a snapshot the admin wrote) */
  stats?: { likes?: number; comments?: number; shares?: number; views?: number };
  language?: string;
  durationSec?: number;
  image?: string;
  imageAlt?: string;
  publishedAt: string;
  official: boolean;
  pinned?: boolean;
  /** the admin's position in its section (1 = first) */
  rank?: number;
  /** likes and shares on this website (each visitor's ❤ and share buttons) */
  ours: { likes: number; shares: number };
}

/** Admin → Media Feed's order: positions (1, 2, 3…) first, then pinned, then newest */
export const byPosition = (a: MediaItem, b: MediaItem) =>
  (a.rank || Infinity) - (b.rank || Infinity) ||
  Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

export interface MediaFeed {
  /** Social Media & Reels */
  social: MediaItem[];
  /** every news report (Digital News, Newspapers, Business Media) */
  news: MediaItem[];
  /** each Media page section's items, newest first */
  sections: Record<MediaSection, MediaItem[]>;
  /** /media's Featured Coverage */
  featured: MediaItem[];
  /** /media's Coverage at a Glance */
  stats: { items: number; languages: number; outlets: number };
}

export const emptySections = (): Record<MediaSection, MediaItem[]> =>
  Object.fromEntries(MEDIA_SECTIONS.map((key) => [key, []])) as unknown as Record<MediaSection, MediaItem[]>;

export const EMPTY_FEED: MediaFeed = { social: [], news: [], sections: emptySections(), featured: [], stats: { items: 0, languages: 0, outlets: 0 } };

const isItem = (v: unknown): v is MediaItem => {
  const o = v as MediaItem;
  return !!o && typeof o === "object" && typeof o.id === "string" && typeof o.url === "string" && /^https?:\/\//i.test(o.url) && typeof o.title === "string";
};

const SOCIAL_CDN_HOST = /(^|\.)(cdninstagram\.com|fbcdn\.net|instagram\.com)$/i;

/** Filters out malformed or already-expired signed Instagram/Facebook CDN thumbnail links */
export function usableMediaImage(src: unknown, nowMs = Date.now()): string | undefined {
  if (typeof src !== "string") return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  try {
    const u = new URL(trimmed);
    if (SOCIAL_CDN_HOST.test(u.hostname)) {
      const oe = u.searchParams.get("oe");
      if (oe && /^[0-9a-f]+$/i.test(oe)) {
        const expMs = Number.parseInt(oe, 16) * 1000;
        if (Number.isFinite(expMs) && expMs <= nowMs) return undefined;
      }
    }
    return trimmed;
  } catch {
    return undefined;
  }
}

/** The API's answer, checked (null when it is not a feed) */
export function parseFeed(data: unknown): MediaFeed | null {
  const d = data as { social?: unknown; news?: unknown; sections?: Record<string, unknown>; featured?: unknown; stats?: Partial<MediaFeed["stats"]> } | null;
  if (!d || !Array.isArray(d.social) || !Array.isArray(d.news)) return null;
  const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
  const fix = (item: MediaItem): MediaItem => ({
    ...item,
    originalUrl: item.url,
    url: `${mediaFeedApiBase()}/media-feed/go/${encodeURIComponent(item.id)}`,
    image: usableMediaImage(item.image),
    ours: { likes: count(item.ours?.likes), shares: count(item.ours?.shares) },
    tabs: Array.isArray(item.tabs) ? item.tabs : [],
    mediaUrl: typeof item.mediaUrl === "string" && /^https:\/\//i.test(item.mediaUrl) ? item.mediaUrl : undefined,
    mediaType: item.mediaType === "audio" ? "audio" : "video",
    archived: item.archived === true || undefined,
    section: (MEDIA_SECTIONS as readonly string[]).includes(item.section) ? item.section : item.kind === "news" ? "digital" : "social",
  });
  const list = (v: unknown) => (Array.isArray(v) ? v.filter(isItem).map(fix) : []);
  const sections = emptySections();
  for (const key of MEDIA_SECTIONS) sections[key] = list(d.sections?.[key]);
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  return {
    social: list(d.social),
    news: list(d.news),
    sections,
    featured: list(d.featured),
    stats: { items: num(d.stats?.items), languages: num(d.stats?.languages), outlets: num(d.stats?.outlets) },
  };
}

/** The backend (moksha-backend-v1); the same choice as lib/websiteSettingsApi.ts */
export function mediaFeedApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production" ? "https://api.mokshasewa.org/api/v1" : "http://localhost:5003/api/v1")
  );
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** "29 Nov 2026" (India time, so the built page and the browser agree) */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : DATE.format(d);
}

/** 58 → "0:58", 4000 → "1:06:40" */
export function formatDuration(sec?: number): string {
  if (!sec || sec < 1) return "";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** 4786 → "4,786", 12500 → "12.5K", 2300000 → "2.3M" */
export function formatCount(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return n.toLocaleString("en-IN");
}

/** Plays on this page (YouTube, or a file uploaded in the admin): the others open on their own site */
// Only a recording / video uploaded in Admin → Media Feed (it has no page anywhere else) plays on this site. YouTube,
// Instagram, Facebook… open on their own site in a new tab, so their views and likes count there.
export const playsHere = (item: MediaItem) => !!item.mediaUrl;

/**
 * An Instagram / Facebook post shown on this page through Instagram's / Facebook's own embed (their official embed page,
 * opened by the visitor's browser: no token, no login, nothing read by our server). Null for other links.
 */
export function socialEmbed(item: MediaItem): string | null {
  let u: URL;
  try {
    u = new URL(item.originalUrl);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|mobile|web)\./, "");
  if (host.endsWith("instagram.com")) {
    const m = u.pathname.match(/\/(p|reels?|tv)\/([A-Za-z0-9_-]+)/);
    return m ? `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed/captioned/` : null;
  }
  if (host.endsWith("facebook.com") || host === "fb.watch") {
    const video = host === "fb.watch" || /\/(reel|videos?|watch)\b/.test(u.pathname);
    return `https://www.facebook.com/plugins/${video ? "video" : "post"}.php?href=${encodeURIComponent(item.url)}&show_text=true&width=500`;
  }
  return null;
}

/** An uploaded recording (radio / podcast): plays with an audio player */
export const isAudio = (item: MediaItem) => !!item.mediaUrl && item.mediaType === "audio";
