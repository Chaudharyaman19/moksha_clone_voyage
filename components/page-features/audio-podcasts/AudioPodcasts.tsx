"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { FeedThumb, languageOf, openLabel, outletOf } from "@/components/page-features/media/feedItem";
import { VideoModal } from "@/components/page-features/media-social/VideoModal";
import { AUDIO_PODCASTS_HERO } from "@/lib/audioPodcasts";
import { useMediaFeed } from "@/lib/mediaFeed";
import { byPosition, formatDate, formatDuration, playsHere, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";
import { LikeButton } from "@/components/page-features/media-social/LikeButton";
import { trackShare } from "@/lib/mediaEngage";

// /audio-podcasts: podcasts and radio features approved in Admin → Media Feed. The newest is Featured; the other
// audio, then TV videos and news reports, are "Related Videos & Articles". Each opens on its publisher's site
// (a YouTube video plays here).

const RELATED_COUNT = 11;

const BADGES: Record<MediaItem["section"], string> = {
  social: "Social post",
  tv: "TV & video",
  digital: "Digital news",
  newspaper: "Newspaper",
  business: "Business media",
  radio: "Radio",
  podcast: "Podcast",
};

function ctaOf(item: MediaItem): string {
  if (item.section === "podcast" || item.section === "radio") return "Listen";
  if (item.format === "short" || item.format === "video" || item.section === "tv") return "Watch";
  return "Read";
}

function ArrowIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 8h10" />
      <path d="m9.5 4.5 3.5 3.5-3.5 3.5" />
    </svg>
  );
}

function ExternalBoxIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6.5 3.5H4a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 4 13.5h7a1.5 1.5 0 0 0 1.5-1.5V9.5" />
      <path d="M9.5 2.5h4v4" />
      <path d="M7.5 8.5 13.5 2.5" />
    </svg>
  );
}

function WhatsAppOutlineIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9.5" stroke="#25D366" strokeWidth="1.9" />
      <path
        d="M8.7 16.7 7 20l3.4-1.6a8.6 8.6 0 0 0 1.6.15"
        stroke="#25D366"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 8.9c.2-.4.45-.4.65-.4h.5c.18 0 .4.07.53.37l.72 1.6c.1.24.06.43-.08.58l-.48.54c-.11.12-.14.28-.05.45.45.79 1.07 1.41 1.86 1.86.17.09.33.06.45-.05l.54-.48c.15-.14.34-.18.58-.08l1.6.72c.3.13.37.35.37.53v.5c0 .2 0 .45-.4.65-.56.34-1.7.46-3.16-.25-1.85-.9-3.33-2.38-4.23-4.23-.71-1.46-.59-2.6-.25-3.16Z"
        fill="#25D366"
      />
    </svg>
  );
}

function LinkChainIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8.5 11.5a3.5 3.5 0 0 0 5 .2l2-2a3.5 3.5 0 0 0-5-5l-1.1 1.1" />
      <path d="M11.5 8.5a3.5 3.5 0 0 0-5-.2l-2 2a3.5 3.5 0 0 0 5 5l1.1-1.1" />
    </svg>
  );
}

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export default function AudioPodcasts({ initialFeed }: { initialFeed: MediaFeed }) {
  const { sections } = useMediaFeed(initialFeed);
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState<MediaItem | null>(null);

  const audio = useMemo(
    () => [...sections.podcast, ...sections.radio].sort(byPosition),
    [sections],
  );
  const featured = audio[0];
  const related = useMemo(
    () => [...audio.slice(1), ...sections.tv, ...sections.digital, ...sections.newspaper, ...sections.business].slice(0, RELATED_COUNT),
    [audio, sections],
  );

  const whatsappShareHref = featured ? `https://wa.me/?text=${encodeURIComponent(`${featured.title} — ${featured.url}`)}` : "";

  async function handleCopyLink() {
    if (!featured) return;
    try {
      await navigator.clipboard.writeText(featured.url);
      trackShare(featured.id, "copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const topRowCards = related.slice(0, 8);
  const bottomRowCards = related.slice(8);

  /** A button that plays a YouTube video here, or a link to the publisher's page */
  const open = (item: MediaItem, className: string, children: React.ReactNode) =>
    playsHere(item) ? (
      <button type="button" onClick={() => setPlaying(item)} className={`cursor-pointer ${className}`}>
        {children}
      </button>
    ) : (
      <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );

  const renderCoverageCard = (item: MediaItem) => (
    <article
      key={item.id}
      className="group flex flex-col rounded-xl border border-[#c8d4e3] bg-white p-3 shadow-[0_3px_12px_-8px_rgba(8,36,84,0.2)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#9fb3ce] hover:shadow-[0_10px_22px_-12px_rgba(8,36,84,0.22)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#eef2f6]">
        <FeedThumb
          item={item}
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 94vw"
          className="object-cover max-md:object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-2 left-2 rounded-[5px] bg-[#f3c452] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#141c2f] shadow-xs">
          {BADGES[item.section]}
        </span>
      </div>

      <h3 className="mt-2.5 truncate text-[14.5px] leading-snug font-semibold text-[#082454]">{outletOf(item)}</h3>

      <p className="mt-0.5 line-clamp-3 flex-1 text-[12.5px] leading-[1.4] text-[#334155]" title={item.title}>
        {item.title}
      </p>

      <div className="mt-3">
        {open(
          item,
          "inline-flex items-center gap-2 rounded-[7px] bg-[#0d2d58] px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-[#081f3f]",
          <>
            <span>{ctaOf(item)}</span>
            <ArrowIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>,
        )}
      </div>
    </article>
  );

  return (
    <>
      <Topbar />
      <Navbar />

      <main className="overflow-x-clip bg-white pt-[112px]">
        {/* 1. Dark Navy Hero Banner with Podcast Studio */}
        <section className="relative isolate overflow-hidden bg-[#002955]">
          <div className="relative mx-auto w-full lg:aspect-[1638/334] lg:min-h-[260px]">
            <Image
              src={AUDIO_PODCASTS_HERO.image}
              alt={AUDIO_PODCASTS_HERO.imageAlt}
              fill
              priority
              unoptimized
              sizes="100vw"
              className="-z-10 hidden object-cover object-right md:block"
            />

            <div className={`${CONTAINER} flex h-full items-center py-10 sm:py-12 md:py-10 lg:py-0`}>
              <div className="max-w-[520px]">
                <p className="text-[12.5px] font-semibold tracking-[0.06em] text-[#eab33d] uppercase sm:text-[13.5px]">
                  {AUDIO_PODCASTS_HERO.eyebrow}
                </p>

                <h1 className="mt-2 text-[30px] leading-[1.15] font-semibold tracking-tight text-white sm:text-[36px] lg:text-[41px]">
                  {AUDIO_PODCASTS_HERO.title}
                </h1>

                <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#dce7f7] sm:text-[16px]">
                  Listen to podcasts, radio features{" "}
                  <br className="hidden sm:inline" />
                  and conversations about Moksha Sewa.
                </p>

                <div className="mt-5 sm:mt-6">
                  <a
                    href={AUDIO_PODCASTS_HERO.ctaHref}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#eab543] px-5 py-2.5 text-[13.5px] font-semibold text-[#0b1f3f] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)] transition hover:bg-[#f2c258] active:scale-[0.98] sm:text-[14.5px]"
                  >
                    <span>{AUDIO_PODCASTS_HERO.ctaLabel}</span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="relative aspect-[16/7] w-full md:hidden">
              <Image
                src={AUDIO_PODCASTS_HERO.image}
                alt={AUDIO_PODCASTS_HERO.imageAlt}
                fill
                priority
                unoptimized
                sizes="100vw"
                className="object-cover max-md:object-contain object-right"
              />
            </div>
          </div>
        </section>

        {/* 2. Featured Audio Coverage */}
        <section id="featured-audio" className="scroll-mt-32 bg-white py-4 sm:pt-6 sm:pb-6">
          <div className={CONTAINER}>
            <h2 className="text-[24px] leading-tight font-semibold tracking-tight text-[#082454] sm:text-[28px] lg:text-[31px]">
              Featured Audio Coverage
            </h2>

            {!featured ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[#c8d4e3] px-6 py-10 text-center text-[14.5px] text-[#334155]">
                Podcasts and radio features about Moksha Sewa will appear here as soon as they are published.
              </p>
            ) : (
            <div className="group mt-4 rounded-2xl border border-[#c8d4e3] bg-white p-4 shadow-[0_6px_24px_-16px_rgba(8,36,84,0.28)] transition-all duration-300 ease-out hover:border-[#9fb3ce] hover:shadow-[0_12px_28px_-14px_rgba(8,36,84,0.24)] sm:p-5 lg:p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-[310px_1fr] md:items-center lg:grid-cols-[350px_1fr] lg:gap-7 xl:grid-cols-[380px_1fr]">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0e1f3a]">
                  {featured.image ? (
                    <FeedThumb item={featured} sizes="(min-width: 1280px) 380px, (min-width: 768px) 350px, 100vw" className="object-cover max-md:object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]" />
                  ) : (
                    <Image src="/images/audio-podcasts/featured-audio.jpg?v=2" alt="Studio microphone and headphones" fill unoptimized sizes="(min-width: 1280px) 380px, (min-width: 768px) 350px, 100vw" className="object-cover" />
                  )}
                </div>

                <div className="flex flex-col">
                  <p className="text-[13px] sm:text-[13.5px]">
                    <span className="font-semibold text-[#082454]">{outletOf(featured)}</span>{" "}
                    <span className="mx-1.5 text-[#94a3b8]">|</span>{" "}
                    <span className="text-[#475569]">{formatDate(featured.publishedAt)}</span>
                  </p>

                  <h3 className="mt-1.5 text-[20px] leading-snug font-semibold text-[#082454] sm:text-[24px]">{featured.title}</h3>

                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#1e293b]">
                    {BADGES[featured.section]} · {languageOf(featured)}
                  </p>

                  {featured.summary && (
                    <p className="mt-1.5 line-clamp-4 text-[13.5px] leading-relaxed text-[#334155] sm:text-[14.5px]">{featured.summary}</p>
                  )}

                  {formatDuration(featured.durationSec) && (
                    <div className="mt-3 flex items-center gap-2.5">
                      <span className="rounded-[5px] bg-[#f8da8c] px-2.5 py-0.5 text-[12px] font-semibold text-[#082454] tabular-nums">
                        {formatDuration(featured.durationSec)}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    {open(
                      featured,
                      "inline-flex items-center gap-2 rounded-lg bg-[#0d2d58] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#081f3f] active:scale-[0.99] sm:text-[13.5px]",
                      <>
                        <span>{playsHere(featured) ? "Play Episode" : openLabel(featured, "Listen")}</span>
                        {!playsHere(featured) && <ExternalBoxIcon className="h-3.5 w-3.5" />}
                      </>,
                    )}

                    <div className="flex items-center gap-3.5 text-[13px] font-medium text-[#1e293b]">
                      {featured && <LikeButton item={featured} className="text-[13px] font-medium text-[#1e293b]" />}
                      {featured && <span aria-hidden="true" className="h-3.5 w-px bg-[#cbd5e1]" />}
                      <a
                        href={whatsappShareHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => featured && trackShare(featured.id, "whatsapp")}
                        className="inline-flex items-center gap-1.5 transition hover:text-[#082454]"
                      >
                        <WhatsAppOutlineIcon className="h-4.5 w-4.5" />
                        <span>WhatsApp</span>
                      </a>{" "}
                      <span aria-hidden="true" className="h-3.5 w-px bg-[#cbd5e1]" />{" "}
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#082454]"
                      >
                        <LinkChainIcon className="h-4 w-4 text-[#0d2d58]" />
                        <span>{copied ? "Copied!" : "Copy Link"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </section>

        {/* 3. Related Videos & Articles (Rows 1-2: 4 cols, Row 3: 3 cols matching mockup) */}
        {related.length > 0 && (
        <section className="bg-white pt-2 pb-16 sm:pb-20">
          <div className={CONTAINER}>
            <h2 className="text-[24px] leading-tight font-semibold tracking-tight text-[#082454] sm:text-[28px] lg:text-[31px]">
              Related Videos &amp; Articles
            </h2>
            <p className="mt-1 text-[14px] text-[#334155] sm:text-[15px]">
              Watch or read more coverage of Moksha Sewa.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {topRowCards.map(renderCoverageCard)}
            </div>

            {bottomRowCards.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:w-[86%] lg:grid-cols-3">
                {bottomRowCards.map(renderCoverageCard)}
              </div>
            )}
          </div>
        </section>
        )}
      </main>

      <Footer />

      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </>
  );
}
