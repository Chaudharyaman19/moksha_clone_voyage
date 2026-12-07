"use client";

import { useEffect, useRef, type ComponentPropsWithRef, type Ref } from "react";

/**
 * A drop-in <video> (same element, same props, same classes) for videos that play by themselves.
 *
 * A plain <video autoPlay preload="auto"> downloads the whole file as soon as the page opens, even far
 * below the fold — tens of MB on a phone, which slows every image on the page. This one renders the
 * same video with nothing downloaded, and starts it (muted autoplay, as before) once it comes near
 * the screen. After that it behaves exactly like the original video.
 */
export default function LazyVideo({ autoPlay, preload, ref, ...props }: ComponentPropsWithRef<"video">) {
  const own = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = own.current;
    if (!video || !autoPlay) return;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      video.preload = (preload ?? "auto") as HTMLVideoElement["preload"];
      video.autoplay = true;
      video.play().catch(() => {});
    };
    if (typeof IntersectionObserver === "undefined") {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [autoPlay, preload]);

  const setRef = (node: HTMLVideoElement | null) => {
    own.current = node;
    assignRef(ref, node);
  };

  return <video ref={setRef} preload={autoPlay ? "none" : preload} {...props} />;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}
