"use client";

import { createContext, useContext } from "react";
import { mergeLandingSections, type LandingSectionContent, type LandingSectionItem } from "@/lib/landingContent";
import type { WebsitePageKey } from "@/lib/websiteSettingsApi";
import { GLOBAL_SECTION_KEYS } from "@/lib/globalSections";

const GLOBAL_KEYS = new Set<string>(GLOBAL_SECTION_KEYS);

/** One link of the header menu the admin edits in Navigation Menus (location "Header"). */
export type HeaderMenuItem = {
  label: string;
  path: string;
  type?: string;
  openInNewTab?: boolean;
  children?: HeaderMenuItem[];
};
export type GlobalWebsiteContent = { sections: LandingSectionContent[]; headerMenu: HeaderMenuItem[] | null };

const DEFAULT_SECTIONS = mergeLandingSections();
// null = no page provider above (pages that render Topbar / Navbar / Footer on their own)
const WebsiteContentContext = createContext<LandingSectionContent[] | null>(null);
// Filled once in the root layout from the same /settings response, so the site chrome shows the
// admin's footer / topbar / navbar on every page, provider or not.
const GlobalWebsiteContext = createContext<GlobalWebsiteContent | null>(null);

export function WebsiteContentProvider({
  sections,
  children,
}: {
  sections: LandingSectionContent[];
  children: React.ReactNode;
  page?: WebsitePageKey;
}) {
  return <WebsiteContentContext.Provider value={sections}>{children}</WebsiteContentContext.Provider>;
}

export function GlobalWebsiteProvider({ value, children }: { value: GlobalWebsiteContent; children: React.ReactNode }) {
  return <GlobalWebsiteContext.Provider value={value}>{children}</GlobalWebsiteContext.Provider>;
}

export function useWebsiteSection(key: string) {
  const sections = useContext(WebsiteContentContext);
  const global = useContext(GlobalWebsiteContext);
  const own = sections?.find((section) => section.key === key);
  if (own) return own;
  if (GLOBAL_KEYS.has(key)) {
    const shared = global?.sections.find((section) => section.key === key);
    if (shared) return shared;
  }
  return sections ? undefined : DEFAULT_SECTIONS.find((section) => section.key === key);
}

/** The header menu from Navigation Menus, or null when the API did not answer (use built-in links). */
export function useHeaderMenu() {
  return useContext(GlobalWebsiteContext)?.headerMenu ?? null;
}

export function WebsiteSection({
  name,
  children,
  showIfMissing = false,
}: {
  name: string;
  children: React.ReactNode;
  showIfMissing?: boolean;
}) {
  const section = useWebsiteSection(name);
  // Hide if: section not found (and showIfMissing not set), or explicitly disabled
  if (!section && !showIfMissing) return null;
  if (section?.enabled === false || (section as any)?.visible === false) return null;

  return (
    <div data-website-section={name} style={{ display: "contents" }}>
      {children}
    </div>
  );
}

export function textOrFallback(value: string | undefined, fallback: string, maxLength?: number) {
  const next = value?.trim() || fallback;
  if (!maxLength || next.length <= maxLength) return next;
  const truncated = next
    .slice(0, Math.max(0, maxLength - 3))
    .trimEnd()
    .replace(/[.\u2026]+$/g, "");
  return `${truncated}...`;
}

const squash = (v: string) => v.replace(/\\n/g, " ").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Admin text with the built-in copy as fallback, like textOrFallback, but a value that is still
 * the original seed text (`seeded`) also falls back: the site's design copy has moved on since the
 * CMS was seeded, and only a real edit in the admin should replace it.
 */
export function cmsText(value: string | undefined, fallback: string, seeded: string[] = [], maxLength?: number) {
  const v = value?.trim();
  if (!v || seeded.some((old) => squash(old) === squash(v))) return fallback;
  return textOrFallback(v, fallback, maxLength);
}

export function imageOrFallback(value: string | undefined, fallback: string) {
  const source = value?.trim();
  if (!source) return fallback;
  if (source.startsWith("/")) return source;
  try {
    const url = new URL(source);
    return url.protocol === "http:" || url.protocol === "https:" ? source : fallback;
  } catch {
    return fallback;
  }
}

export function itemOrFallback<T extends LandingSectionItem>(items: LandingSectionItem[] | undefined, index: number, fallback: T): T {
  return { ...fallback, ...(items?.[index] ?? {}) };
}
