"use client";

import { mediaFeedApiBase } from "./mediaFeed.core";

// Media Feed likes and shares on this website (counted in Admin → Media Feed → Engagement). Opens are counted by the
// item's link itself (/media-feed/go/:id). A visitor's likes are remembered in this browser, so a second click unlikes.

const VISITOR_KEY = "ms-media-visitor";
const LIKES_KEY = "ms-media-likes";

function visitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    return "";
  }
}

function likedSet(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || "[]") as string[]);
  } catch {
    return new Set();
  }
}

export const isLiked = (id: string) => likedSet().has(id);

async function post(id: string, action: "like" | "share", body: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${mediaFeedApiBase()}/media-feed/posts/${encodeURIComponent(id)}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, v: visitorId() }),
      keepalive: true,
    });
    if (!res.ok) return null;
    return ((await res.json()) as { data?: Record<string, unknown> }).data ?? {};
  } catch {
    return null;
  }
}

/** Likes (or, liked already, unlikes) an item: the new total, or null when the server could not be reached */
export async function toggleLike(id: string, on: boolean): Promise<number | null> {
  const set = likedSet();
  if (on) set.add(id);
  else set.delete(id);
  try {
    localStorage.setItem(LIKES_KEY, JSON.stringify([...set].slice(-500)));
  } catch {
    /* private mode: the like still counts */
  }
  const out = await post(id, "like", { on });
  if (out && typeof out.likes === "number") return out.likes;
  // not counted: this browser forgets it too, so the heart and the server agree
  const back = likedSet();
  if (on) back.delete(id);
  else back.add(id);
  try {
    localStorage.setItem(LIKES_KEY, JSON.stringify([...back].slice(-500)));
  } catch {
    /* private mode */
  }
  return null;
}

/** Counts a share ("whatsapp", "copy", "native"); never waits or fails the button */
export function trackShare(id: string, via: "whatsapp" | "copy" | "native" | "other"): void {
  void post(id, "share", { via });
}
