"use client";

import { useRef, useState, type SyntheticEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { imageOrFallback, itemOrFallback, textOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";
import AccentTitle from "../shared/AccentTitle";

/*
 * Home: "Blessings from Spiritual Leaders" (sits right above "Sewa In Action").
 *
 * The video card adapts to the video's shape:
 *  - landscape (full-frame) video  -> fills the whole card
 *  - portrait (phone) video        -> centred 9:16 frame on a blurred, darkened backdrop
 * The shape is read from the video's metadata, or from the poster image when no video is set yet.
 */

const DEFAULTS = {
  eyebrow: "Blessings & Good Wishes",
  title: "Blessings from Spiritual Leaders",
  accent: "Spiritual Leaders",
  subtitle: "पूज्य गुरुजनों का आशीर्वाद",
  poster: "/blessings/guruji-portrait.jpg",
  videoUrl: "/vedio/WhatsApp%20Video%202026-12-02%20at%204.36.23%20PM.mp4",
  barLabel: "Watch the Blessing",
  duration: "1:48",
  buttonLabel: "Watch More Moksha Sewa Videos",
  buttonHref: "/mokshavediogallery",
};

const LEADER = {
  title: "HH Shri Rajrajeshwar Guruji",
  subtitle: "Founder, International Siddhashram Shakti Centre, Harrow, London",
  description:
    "Guruji founded the Centre in 2000. His work in the UK spans community service, interfaith dialogue and Hindu cultural programmes.",
  label: "Blessings for Moksha Sewa",
  value:
    "Guruji offers his blessings to Moksha Sewa, a Namo Gange Trust initiative helping families arrange dignified final rites and receive practical support.",
};

const SERVICES = ["Final Journey Transport", "Cremation Coordination", "Ritual & Priest Support", "On-Ground Family Support"];

type Orientation = "landscape" | "portrait";

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Razor-sharp vector golden-saffron lotus emblem with transparent background. */
function LotusIconSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 42" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id="sb-lotus-center" x1="32" y1="4" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBB040" />
          <stop offset="100%" stopColor="#E66C1F" />
        </linearGradient>
        <linearGradient id="sb-lotus-side" x1="32" y1="10" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8A338" />
          <stop offset="100%" stopColor="#DF661C" />
        </linearGradient>
        <linearGradient id="sb-lotus-outer" x1="32" y1="18" x2="32" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F49D37" />
          <stop offset="100%" stopColor="#D65B19" />
        </linearGradient>
      </defs>
      <path d="M32 37C24 35 12 31 6 20C14 21 23 26 28 34" fill="url(#sb-lotus-outer)" opacity="0.9" />
      <path d="M32 37C40 35 52 31 58 20C50 21 41 26 36 34" fill="url(#sb-lotus-outer)" opacity="0.9" />
      <path d="M32 37C24 33 17 24 18 11C24 15 29 24 31 35" fill="url(#sb-lotus-side)" />
      <path d="M32 37C40 33 47 24 46 11C40 15 35 24 33 35" fill="url(#sb-lotus-side)" />
      <path d="M32 4C25 14 25 27 32 37C39 27 39 14 32 4Z" fill="url(#sb-lotus-center)" />
      <path d="M24 38.5C29 37 35 37 40 38.5" stroke="#E08B2C" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/** Sharp vector golden lotus line-art flourish matching the top-left corner of the design. */
function LotusLineArtSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 120" fill="none" aria-hidden className={className}>
      <g stroke="#D9AF6B" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        {/* Flowing horizontal stems */}
        <path d="M-8 66C52 82 118 104 206 115" opacity="0.45" />
        <path d="M-8 78C68 95 148 110 245 117" opacity="0.35" />
        {/* Large lotus flower */}
        <path d="M126 101C114 82 114 54 126 38C138 54 138 82 126 101Z" opacity="0.72" />
        <path d="M126 101C106 87 98 63 105 42C118 52 124 75 126 101Z" opacity="0.62" />
        <path d="M126 101C146 87 154 63 147 42C134 52 128 75 126 101Z" opacity="0.62" />
        <path d="M126 101C100 94 84 74 82 54C99 60 113 79 126 101Z" opacity="0.52" />
        <path d="M126 101C152 94 168 74 170 54C153 60 139 79 126 101Z" opacity="0.52" />
        {/* Secondary lotus bud on left */}
        <path d="M52 72C42 54 43 31 54 17C64 31 63 54 52 72Z" opacity="0.55" />
        <path d="M52 72C36 62 29 44 33 27C44 35 49 52 52 72Z" opacity="0.42" />
        <path d="M52 72C68 62 74 45 71 29C60 36 55 53 52 72Z" opacity="0.42" />
      </g>
    </svg>
  );
}

/** Ring + crisp white disc + warm dark-brown triangle matching the site theme. */
function PlayBadge({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block aspect-square rounded-full border-[1.5px] border-white/90 bg-white/15 shadow-[0_8px_24px_rgba(44,24,16,0.3)] backdrop-blur-[1px] transition-transform duration-300 group-hover:scale-105 ${className}`}
    >
      {/* inset % is relative to the badge itself, so the disc keeps its proportion at any size */}
      <span className="absolute inset-[10%] grid place-items-center rounded-full bg-white shadow-inner">
        <Play className="ml-[8%] h-[42%] w-[42%] fill-[#2C1810] text-[#2C1810]" strokeWidth={0} />
      </span>
    </span>
  );
}

export default function SpiritualBlessings() {
  const section = useWebsiteSection("spiritual-blessings");
  const leader = itemOrFallback(section?.items, 0, LEADER);
  const services = SERVICES.map((fallback, index) => textOrFallback(section?.items?.[index + 1]?.title, fallback, 40));

  const videoUrl = section?.videoUrl?.trim() || DEFAULTS.videoUrl;
  const poster = imageOrFallback(section?.image, DEFAULTS.poster);
  const buttonHref = section?.buttonHref?.trim() || DEFAULTS.buttonHref;

  const [videoShape, setVideoShape] = useState<Orientation | null>(null);
  const [posterShape, setPosterShape] = useState<Orientation | null>(null);
  const [duration, setDuration] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const shapeOf = (width: number, height: number): Orientation | null =>
    width && height ? (width >= height ? "landscape" : "portrait") : null;

  const onPosterLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    setPosterShape(shapeOf(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight));
  };

  const readVideo = (video: HTMLVideoElement) => {
    const shape = shapeOf(video.videoWidth, video.videoHeight);
    if (shape) setVideoShape(shape);
    setDuration(formatDuration(video.duration));
  };

  // the metadata can arrive before React hydrates, so also read it as soon as the element is attached
  const attachVideo = (video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video && video.readyState >= 1) readVideo(video);
  };

  const startPlayback = () => {
    setPlaying(true);
    if (videoRef.current && videoRef.current.currentTime < 0.25) {
      videoRef.current.currentTime = 0;
    }
    void videoRef.current?.play().catch(() => undefined);
  };

  // the video decides the layout; without one (or before its metadata) the poster does
  const orientation: Orientation = videoShape ?? posterShape ?? "portrait";
  const isPortrait = orientation === "portrait";
  // a poster of the wrong shape would be badly cropped, so then the video's own first frame is shown instead
  const showPoster = !playing && (!videoUrl || !videoShape || posterShape === videoShape);
  const durationLabel = duration ?? textOrFallback(section?.availabilityText, DEFAULTS.duration, 10);
  const barLabel = textOrFallback(section?.secondaryButtonLabel, DEFAULTS.barLabel, 40);

  /* poster / video; the same element sits in the full card (landscape) or the centred frame (portrait) */
  const media = (
    <>
      <Image
        src={poster}
        alt={`${leader.title} sharing blessings for Moksha Sewa`}
        fill
        quality={95}
        onLoad={onPosterLoad}
        sizes={isPortrait ? "(min-width: 1024px) 220px, 45vw" : "(min-width: 1024px) 50vw, 100vw"}
        className={`object-cover transition-opacity duration-300 ${showPoster ? "opacity-100" : "opacity-0"}`}
      />
      {videoUrl && (
        <video
          ref={attachVideo}
          // #t=0.1 makes browsers paint the first frame while paused
          src={`${videoUrl}#t=0.1`}
          preload="metadata"
          playsInline
          controls={playing}
          onLoadedMetadata={(event) => readVideo(event.currentTarget)}
          onEnded={() => setPlaying(false)}
          className={`absolute inset-0 h-full w-full bg-transparent ${isPortrait ? "object-contain" : "object-cover"} ${showPoster ? "opacity-0" : "opacity-100"}`}
        />
      )}
    </>
  );

  const playOverlay = !playing && (
    <PlayTrigger
      videoUrl={videoUrl}
      href={buttonHref}
      onPlay={startPlayback}
      label={`Play: ${barLabel}`}
      // play button sits exactly where the design places it for each shape
      badgeClassName={
        isPortrait
          ? "absolute left-1/2 top-[55.7%] w-[33%] -translate-x-1/2 -translate-y-1/2"
          : "absolute left-[84.6%] top-[49.7%] w-[clamp(58px,12%,86px)] -translate-x-1/2 -translate-y-1/2"
      }
    />
  );

  return (
    <section
      id="spiritual-blessings-section"
      aria-labelledby="spiritual-blessings-title"
      className="relative w-full overflow-hidden bg-white"
    >
      {/* Soft cream top wash behind heading */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[118px] bg-gradient-to-b from-[#FCF8EE] via-[#FEFDF9] to-white sm:h-[130px]" />

      <div className="relative z-10 mx-auto w-full max-w-[min(1280px,calc(100vw-56px))] px-[16px] pb-7 pt-1.5 sm:px-[20px] sm:pb-9 lg:px-[16px]">
        {/* Heading + anchored corner art whose bottom meets the top edge of both cards cleanly */}
        <div className="relative pb-2.5 sm:pb-3">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-screen -translate-x-1/2 sm:block">
            <div className="absolute bottom-[-4px] left-0 w-[235px] lg:w-[290px]">
              <LotusLineArtSvg className="h-auto w-full" />
            </div>
            <div className="absolute bottom-[-4px] right-0 w-[220px] lg:w-[265px]">
              <Image
                src="/blessings/diya-flowers.png"
                alt=""
                width={560}
                height={264}
                quality={95}
                className="h-auto w-full drop-shadow-[0_2px_6px_rgba(44,24,16,0.08)]"
              />
            </div>
          </div>

          <header className="relative z-10 mx-auto max-w-[760px] text-center">
            <LotusIconSvg className="mx-auto h-[28px] w-auto sm:h-[32px]" />
            <div className="mt-0.5 flex items-center justify-center gap-2 sm:gap-4">
              <span aria-hidden className="h-px w-8 shrink-0 bg-[#C99A4B] sm:w-14" />
              <span className="lt-eyebrow min-w-0 whitespace-nowrap font-sans text-[11.5px] font-semibold uppercase tracking-[0.12em] sm:text-[12.5px]">
                {textOrFallback(section?.eyebrow, DEFAULTS.eyebrow, 50)}
              </span>
              <span aria-hidden className="h-px w-8 shrink-0 bg-[#C99A4B] sm:w-14" />
            </div>
            <h2 id="spiritual-blessings-title" className="mt-0.5 font-sans text-[24px] font-bold leading-[1.12] text-[#21130D] sm:text-[30px]">
              <AccentTitle text={textOrFallback(section?.title, DEFAULTS.title, 80)} accent={section?.title ? undefined : DEFAULTS.accent} />
            </h2>
            <p className="mt-0.5 text-[13.5px] font-medium text-[#5B4635] sm:text-[14px]">
              {textOrFallback(section?.subtitle, DEFAULTS.subtitle, 80)}
            </p>
          </header>
        </div>

        <div className="relative z-20 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {/* ── Video card ── */}
          <article className="flex min-w-0 flex-col overflow-hidden rounded-[14px] bg-[#261912] shadow-[0_12px_30px_rgba(44,24,16,0.18)]">
            <div className={`relative w-full overflow-hidden lg:aspect-auto lg:min-h-[268px] lg:flex-1 ${isPortrait ? "aspect-[4/3] sm:aspect-video" : "aspect-video"}`}>
              {isPortrait ? (
                <>
                  {/* Balanced warm medium-dark blurred backdrop around the centered portrait video */}
                  <div aria-hidden className="absolute inset-0">
                    <Image src={poster} alt="" fill sizes="50vw" quality={50} className="scale-110 object-cover opacity-80 blur-lg brightness-75" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(36,23,15,0.28)_0%,rgba(28,17,11,0.56)_60%,rgba(20,12,8,0.74)_100%)]" />
                  </div>
                  <div className="absolute inset-y-0 left-1/2 aspect-[190/338] -translate-x-1/2 overflow-hidden bg-[#1D120C] shadow-[0_0_32px_rgba(0,0,0,0.34)]">
                    {media}
                    {playOverlay}
                  </div>
                </>
              ) : (
                <>
                  {media}
                  {playOverlay}
                </>
              )}
            </div>

            <div className="flex min-h-[46px] items-center justify-between gap-3 border-t border-[#C99A4B]/40 bg-gradient-to-r from-[#2C1810] via-[#3A2216] to-[#2C1810] px-5 py-2 sm:px-6">
              <p className="min-w-0 truncate text-[15.5px] font-semibold text-white sm:text-[17px]">{barLabel}</p>
              <span className="shrink-0 rounded-[5px] bg-white px-2.5 py-0.5 text-[12.5px] font-bold tabular-nums text-[#2C1810] sm:text-[13px]">
                {durationLabel}
              </span>
            </div>
          </article>

          {/* ── Details card ── */}
          <article className="flex min-w-0 flex-col rounded-[14px] border border-[#EBDCC7] bg-white px-5 py-4 shadow-[0_10px_28px_rgba(90,64,48,0.08)] sm:px-6 sm:py-5">
            <h3 className="text-[21px] font-bold leading-tight text-[#21130D] sm:text-[24px]">{textOrFallback(leader.title, LEADER.title, 70)}</h3>
            <p className="mt-1 text-[12.5px] font-medium leading-snug text-[#5A4030] sm:text-[13.5px]">
              {textOrFallback(leader.subtitle, LEADER.subtitle, 120)}
            </p>
            <p className="mt-2 text-[12.5px] leading-[1.55] text-[#5B4635] sm:text-[13.5px]">
              {textOrFallback(leader.description, LEADER.description, 260)}
            </p>

            <div className="mt-3 rounded-[8px] border border-[#EFE2CF] bg-[#FBF5EA] px-3.5 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#B76B16] sm:text-[11.5px]">
                {textOrFallback(leader.label, LEADER.label, 60)}
              </p>
              <p className="mt-1 text-[12.5px] leading-[1.55] text-[#3D2A1E] sm:text-[13.5px]">{textOrFallback(leader.value, LEADER.value, 280)}</p>
            </div>

            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.04em] text-[#2C1810] sm:text-[11.5px]">
              {textOrFallback(section?.secondaryTitle, "Services featured in the video", 60)}
            </p>
            <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2 sm:gap-2">
              {services.map((service) => (
                <li
                  key={service}
                  className="flex min-w-0 items-center gap-2 rounded-[5px] border border-[#F0E4D2] bg-[#FDF8EF] px-2.5 py-1.5 text-[12px] font-semibold text-[#3D2A1E] sm:text-[12.5px]"
                >
                  <span aria-hidden className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#D58A1E]" />
                  <span className="min-w-0 truncate">{service}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3.5">
              <Link
                href={buttonHref}
                className="inline-flex min-h-[38px] max-w-full items-center justify-center gap-2.5 rounded-[6px] bg-gradient-to-b from-[#9C794C] to-[#7A5A31] px-4 py-1.5 text-center text-[13px] font-semibold leading-tight text-white shadow-[0_6px_16px_rgba(115,83,47,0.24)] transition hover:from-[#8B6A3E] hover:to-[#6B4E2A] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C99A4B]/35 sm:px-5 sm:text-[13.5px]"
              >
                {textOrFallback(section?.buttonLabel, DEFAULTS.buttonLabel, 45)}
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

/** Plays the video inline; with no video uploaded yet it opens the video gallery instead. */
function PlayTrigger({
  videoUrl,
  href,
  onPlay,
  label,
  badgeClassName,
}: {
  videoUrl: string;
  href: string;
  onPlay: () => void;
  label: string;
  badgeClassName: string;
}) {
  const className = "group absolute inset-0 z-10 block cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F4C46A]/60";
  if (videoUrl) {
    return (
      <button type="button" onClick={onPlay} aria-label={label} className={className}>
        <PlayBadge className={badgeClassName} />
      </button>
    );
  }
  return (
    <Link href={href} aria-label={label} className={className}>
      <PlayBadge className={badgeClassName} />
    </Link>
  );
}
