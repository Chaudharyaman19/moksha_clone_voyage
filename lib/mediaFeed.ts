"use client";

import { useEffect, useState } from "react";
import { mediaFeedApiBase, parseFeed, type MediaFeed } from "./mediaFeed.core";

// The Media Archive's posts and news (Admin → Media Feed): read when the page is served (lib/mediaFeed.server.ts, so
// they are in the page's HTML), then read again in the browser, so a post the sync found after the build shows too.

let live: Promise<MediaFeed | null> | undefined;

function loadFeed(): Promise<MediaFeed | null> {
  live ??= (async () => {
    try {
      const res = await fetch(`${mediaFeedApiBase()}/media-feed`, { cache: "no-store" });
      if (!res.ok) return null;
      return parseFeed((await res.json())?.data);
    } catch {
      return null;
    }
  })();
  return live;
}

/** The feed read when the page was served, replaced by a fresh one once it loads (kept when the backend is down) */
export function useMediaFeed(initial: MediaFeed): MediaFeed {
  const [feed, setFeed] = useState(initial);
  useEffect(() => {
    let active = true;
    loadFeed().then((value) => {
      if (active && value) setFeed(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return feed;
}
