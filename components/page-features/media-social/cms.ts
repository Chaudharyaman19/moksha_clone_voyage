"use client";

import { useWebsiteSection } from "@/components/website/WebsiteContentContext";

// The page's words come from Admin → Pages & CMS → Social Media & Reels (settings.mediaSocialPage). Each component
// asks for its section here; a field left empty keeps the built-in words of content.ts.

const SECTION_KEYS: Record<string, string> = {
  hero: "media-social-hero",
  posts: "media-social-posts",
  news: "media-social-news",
  back: "media-social-back",
};

/**
 *   undefined → not saved yet: the built-in words
 *   null      → switched off in the admin: the section is not shown
 *   object    → the saved words
 */
export function usePageSection<T extends object>(_page: string, section: string): T | null | undefined {
  const saved = useWebsiteSection(SECTION_KEYS[section] ?? section) as (T & { enabled?: boolean }) | undefined;
  if (!saved) return undefined;
  if (saved.enabled === false) return null;
  return saved;
}

/** The defaults, with every text the admin filled in put over them */
export function texts<D extends object>(saved: unknown, defaults: D): D {
  const out = { ...defaults } as Record<string, unknown>;
  const source = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  for (const key of Object.keys(defaults)) {
    if (typeof (defaults as Record<string, unknown>)[key] !== "string") continue;
    const value = source[key];
    if (typeof value === "string" && value.trim()) out[key] = value.trim();
  }
  return out as D;
}

export const mediaUrl = (path: string) => path;
