"use client";

import { useEffect, useState } from "react";
import { isLiked, toggleLike } from "@/lib/mediaEngage";
import type { MediaItem } from "@/lib/mediaFeed.core";

// ❤ with this website's like count for one Media Feed item. Liked (in this browser) it is filled; a second click unlikes.

export function LikeButton({ item, className = "" }: { item: Pick<MediaItem, "id" | "title" | "ours">; className?: string }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(item.ours?.likes ?? 0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // read after the page shows: the server never knows this browser's likes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiked(isLiked(item.id));
  }, [item.id]);

  async function click() {
    const on = !liked;
    setFailed(false);
    setLiked(on);
    setCount((n) => Math.max(0, n + (on ? 1 : -1)));
    const total = await toggleLike(item.id, on);
    if (total !== null) return setCount(total);
    // not reached the server: back as it was
    setLiked(!on);
    setCount((n) => Math.max(0, n + (on ? -1 : 1)));
    setFailed(true);
  }

  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={liked}
      aria-label={`${liked ? "Unlike" : "Like"}: ${item.title}`}
      className={`inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-[#111] transition-colors hover:text-[#C0392B] ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-[1.15em] ${liked ? "fill-[#E0245E] stroke-[#E0245E]" : "fill-none stroke-current"}`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
      <span>{failed ? "Try again" : count > 0 ? count : "Like"}</span>
    </button>
  );
}
