// The Media Archive's feed: types and helpers with no React, used by the page on the server (lib/mediaFeed.server.ts)
// and in the browser (lib/mediaFeed.ts).

export interface MediaItem {
  id: string;
  kind: "social" | "news";
  platform: "youtube" | "instagram" | "facebook" | "x" | "linkedin" | "reddit" | "podcast" | "news" | "web";
  format: "short" | "video" | "post" | "thread" | "article";
  /** the filter tabs it belongs to: short | youtube | x | community | official */
  tabs: string[];
  url: string;
  videoId?: string;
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
}

export interface MediaFeed {
  social: MediaItem[];
  news: MediaItem[];
}

const isItem = (v: unknown): v is MediaItem => {
  const o = v as MediaItem;
  return !!o && typeof o === "object" && typeof o.id === "string" && typeof o.url === "string" && /^https?:\/\//i.test(o.url) && typeof o.title === "string";
};

/** The API's answer, checked (null when it is not a feed) */
export function parseFeed(data: unknown): MediaFeed | null {
  const d = data as { social?: unknown; news?: unknown } | null;
  if (!d || !Array.isArray(d.social) || !Array.isArray(d.news)) return null;
  const fix = (item: MediaItem) => ({ ...item, tabs: Array.isArray(item.tabs) ? item.tabs : [] });
  return { social: d.social.filter(isItem).map(fix), news: d.news.filter(isItem).map(fix) };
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

/** Plays on this page (YouTube): the others open on their own site */
export const playsHere = (item: MediaItem) => item.platform === "youtube" && !!item.videoId;
