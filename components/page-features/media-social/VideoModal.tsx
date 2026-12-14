"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isAudio, socialEmbed, type MediaItem } from "@/lib/mediaFeed.core";
import { CloseIcon } from "./icons";

import { cldBg } from "@/lib/cloudinary";
// A YouTube video or Short, played on this page (youtube-nocookie: no YouTube cookies until it plays).
// Shorts / Reels in their own tall 9:16 frame, other videos 16:9. Esc, the ✕ or a click outside closes it.
// Rendered into <body>: the page's <main> is `isolate`, so inside it the site header and the floating buttons would
// sit on top of the video.

export function VideoModal({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [failedImg, setFailedImg] = useState<string | null>(null);
  const audio = isAudio(item);
  // an uploaded video / recording wins; else an Instagram / Facebook post plays in their own embed
  const embed = item.mediaUrl ? null : socialEmbed(item);
  const tall = item.format === "short" && !audio && !embed;
  const thumbSrc = item.image && failedImg !== item.image ? cldBg(item.image, 1280) : undefined;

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
        className={`relative w-full ${embed ? "max-w-[500px]" : audio ? "max-w-[560px]" : tall ? "max-w-[min(420px,calc((100dvh-10rem)*9/16))]" : "max-w-[min(1100px,calc((100dvh-10rem)*16/9))]"}`}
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
        {embed ? (
          // Instagram / Facebook's own post embed: scrolls inside when the caption is long
          <div className="overflow-hidden rounded-xl bg-white">
            <iframe src={embed} title={item.title} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen className="h-[min(760px,calc(100dvh-10rem))] w-full border-0" />
          </div>
        ) : audio ? (
          <div className="overflow-hidden rounded-xl bg-[#111]">
            {thumbSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={item.image} src={thumbSrc} alt={item.imageAlt || ""} className="aspect-video w-full object-cover" onError={() => setFailedImg(item.image!)} />
            )}
            <div className="p-4">
              {item.sourceName && <p className="mb-2 text-[13px] text-white/75">{item.sourceName}</p>}
              <audio src={item.mediaUrl} controls autoPlay preload="metadata" className="w-full">
                Your browser cannot play this recording.
              </audio>
            </div>
          </div>
        ) : (
          <div className={`overflow-hidden rounded-xl bg-black ${tall ? "aspect-[9/16]" : "aspect-video"}`}>
            {item.mediaUrl ? (
              <video src={item.mediaUrl} poster={thumbSrc} controls autoPlay playsInline preload="metadata" className="size-full bg-black object-contain">
                Your browser cannot play this video.
              </video>
            ) : (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={item.title}
                allow="autoplay; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                className="size-full border-0"
              />
            )}
          </div>
        )}
        <p className="mt-3 line-clamp-2 text-[15px] leading-snug font-normal text-white">{item.title}</p>
      </div>
    </div>,
    document.body,
  );
}
