import { mediaFeedApiBase, parseFeed, type MediaFeed } from "./mediaFeed.core";

const EMPTY: MediaFeed = { social: [], news: [] };

/**
 * The approved posts and news for "/media/social-media-reels", read when the page is served. Only what an admin
 * approved in Admin → Media Feed comes back; when the backend does not answer the page shows its empty message.
 */
export async function getMediaFeed(): Promise<MediaFeed> {
  try {
    const res = await fetch(`${mediaFeedApiBase()}/media-feed`, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return EMPTY;
    return parseFeed((await res.json())?.data) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}
