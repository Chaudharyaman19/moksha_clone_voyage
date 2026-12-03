"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "@/lib/mediaFeed.core";
import { CloseIcon } from "./icons";

// A YouTube video or Short, played on this page (youtube-nocookie: no YouTube cookies until it plays).
// Shorts / Reels in their own tall 9:16 frame, other videos 16:9. Esc, the ✕ or a click outside closes it.
// Rendered into <body>: the page's <main> is `isolate`, so inside it the site header and the floating buttons would
// sit on top of the video.

export function VideoModal({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const tall = item.format === "short";

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={item.title} className="fixed inset-0 z-[2147483000] flex items-center justify-center bg-black/85 p-4 pt-16" onClick={onClose}>
      <div
        className={`relative w-full ${tall ? "max-w-[min(420px,calc((100dvh-10rem)*9/16))]" : "max-w-[min(1100px,calc((100dvh-10rem)*16/9))]"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -top-11 right-0 flex size-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
        >
          <CloseIcon className="size-5" />
        </button>
        <div className={`overflow-hidden rounded-xl bg-black ${tall ? "aspect-[9/16]" : "aspect-video"}`}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${item.videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={item.title}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className="size-full border-0"
          />
        </div>
        <p className="mt-3 line-clamp-2 text-[15px] leading-snug font-normal text-white">{item.title}</p>
      </div>
    </div>,
    document.body,
  );
}
