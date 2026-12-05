"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Starts loading a page the moment the visitor shows they are about to open it — pointer over a link,
 * finger down on it, or keyboard focus — so by the time the click lands the page is (nearly) ready.
 *
 * The site's pages are rendered fresh on every request, so Next.js cannot prefetch them in advance on
 * its own; this asks for one page at a time, only for links the visitor is about to click (no extra
 * downloads for links that are merely visible). Renders nothing.
 */
const RECENT_MS = 30_000;

export default function IntentPrefetch() {
  const router = useRouter();

  useEffect(() => {
    const recent = new Map<string, number>();

    const onIntent = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page (or just a #section on it)
      if (/^\/(api|_next|_img)\//.test(url.pathname) || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files, not pages
      const href = url.pathname + url.search;
      const now = Date.now();
      if ((recent.get(href) ?? 0) > now - RECENT_MS) return;
      recent.set(href, now);
      router.prefetch(href);
    };

    const opts = { capture: true, passive: true } as const;
    document.addEventListener("pointerover", onIntent, opts);
    document.addEventListener("touchstart", onIntent, opts);
    document.addEventListener("focusin", onIntent, opts);
    return () => {
      document.removeEventListener("pointerover", onIntent, opts);
      document.removeEventListener("touchstart", onIntent, opts);
      document.removeEventListener("focusin", onIntent, opts);
    };
  }, [router]);

  return null;
}
