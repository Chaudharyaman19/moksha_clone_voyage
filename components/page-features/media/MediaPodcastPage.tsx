"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Headphones, Play } from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { VideoModal } from "@/components/page-features/media-social/VideoModal";
import { LikeButton } from "@/components/page-features/media-social/LikeButton";
import { ShareButton } from "@/components/page-features/media-social/ShareButton";
import { useMediaFeed } from "@/lib/mediaFeed";
import { byPosition, formatDate, formatDuration, playsHere, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";
import { FeedThumb, openLabel, outletOf } from "./feedItem";
import { MEDIA_IMAGES } from "./mediaData";

// /media/podcast (View All of /media → Podcasts & Audio Briefs): the podcasts and radio features approved in
// Admin → Media Feed. The newest one is the episode on top; the rest are listed below. A YouTube episode plays here,
// any other opens on its publisher's site.

function kindOf(item: MediaItem): string {
  return item.section === "radio" ? "RADIO FEATURE" : "PODCAST EPISODE";
}

export default function MediaPodcastPage({ initialFeed }: { initialFeed: MediaFeed }) {
  const feed = useMediaFeed(initialFeed);
  const [playing, setPlaying] = useState<MediaItem | null>(null);

  const episodes = [...feed.sections.podcast, ...feed.sections.radio].sort(byPosition);
  const [main, ...previous] = episodes;

  /** A button that plays a YouTube episode here, or a link to the publisher's page */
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

  const backLink = (
    <div className="mt-6 border-t border-[#CFD9E6] pt-4">
      <Link href="/media#podcasts" className="inline-flex items-center gap-2 text-[14px] font-bold text-[#08244D] transition hover:text-[#C7851B]">
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Media Archive</span>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F7F9FC] font-sans text-[#08244D]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {main ? (
          <>
            {/* ═══ 1. HERO: the newest episode and its player card ═══ */}
            <section className="border-b border-[#DCE4EE] bg-white py-5 sm:py-6">
              <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_410px] xl:gap-9">
                <div className="flex flex-col justify-center gap-4 py-1 sm:gap-5">
                  <div>
                    <p className="text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#B88928] sm:text-[16px]">{kindOf(main)}</p>
                    <p className="mt-1.5 text-[17.5px] font-semibold text-[#3F5370] sm:text-[19px]">
                      {[outletOf(main), formatDate(main.publishedAt)].filter(Boolean).join(" · ")}
                    </p>
                  </div>

                  <div>
                    <h1 className="text-[34px] font-extrabold leading-[1.08] tracking-tight text-[#08244D] sm:text-[42px] lg:text-[44px]">{main.title}</h1>
                    {main.summary && <p className="mt-3 line-clamp-4 text-[16.5px] font-medium text-[#3F5370] sm:text-[18px]">{main.summary}</p>}
                  </div>

                  {main.subtitle && (
                    <div className="flex items-center gap-3">
                      <span aria-hidden className="h-6 w-[3.5px] rounded-full bg-[#D6A13C]" />
                      <p className="text-[16px] font-bold text-[#08244D] sm:text-[17.5px]">{main.subtitle}</p>
                    </div>
                  )}
                </div>

                <div className="overflow-hidden rounded-[14px] bg-[#082348] text-white shadow-[0_14px_30px_rgba(8,36,77,0.16)]">
                  <div className="relative aspect-[992/392] w-full overflow-hidden">
                    <FeedThumb
                      item={main}
                      priority
                      sizes="(min-width: 1024px) 410px, 100vw"
                      fallback={
                        <Image
                          src={MEDIA_IMAGES.podcastBriefHero}
                          alt="Podcast microphone and studio headphones"
                          fill
                          priority
                          quality={95}
                          sizes="(min-width: 1024px) 410px, 100vw"
                          className="object-cover"
                        />
                      }
                    />
                  </div>

                  <div className="px-5 pb-4 pt-3 text-left">
                    <div className="flex items-baseline justify-start gap-2.5">
                      <span className="text-[18px] font-extrabold text-white">{outletOf(main)}</span>
                      {main.author && (
                        <>
                          <span aria-hidden className="text-white/30">|</span>
                          <span className="text-[12.5px] font-medium text-[#C5D3E3]">{main.author}</span>
                        </>
                      )}
                    </div>

                    {(main.durationSec || main.language) && (
                      <div className="mt-1 flex items-center justify-start gap-2.5">
                        {formatDuration(main.durationSec) && (
                          <span className="rounded-[5px] bg-[#E8C16E] px-2 py-0.5 text-[11px] font-extrabold text-[#08244D]">{formatDuration(main.durationSec)}</span>
                        )}
                        {main.language && <span className="text-[12.5px] font-medium text-[#DCE6F2]">{main.language}</span>}
                      </div>
                    )}

                    {open(
                      main,
                      "mt-3 flex h-[38px] w-full items-center justify-start gap-2.5 rounded-[8px] bg-[#F2C974] px-4 text-[14px] font-extrabold text-[#08244D] transition hover:brightness-105",
                      <>
                        <Play className="h-4 w-4 fill-current" />
                        <span>{playsHere(main) ? "Play Episode" : openLabel(main, "Listen")}</span>
                        {!playsHere(main) && <ExternalLink className="ml-auto h-3.5 w-3.5" />}
                      </>,
                    )}
                    <div className="mt-2 flex items-center gap-3">
                      <LikeButton item={main} className="!text-[10.5px] !text-white hover:!text-[#F2C974]" />
                      <ShareButton itemId={main.id} url={main.url} title={main.title} label="Share" copiedText="Link copied" className="size-[26px] bg-white hover:!bg-[#F2C974]" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ═══ 2. MORE EPISODES ═══ */}
            <section className="py-5 sm:py-6">
              <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
                {previous.length > 0 && (
                  <>
                    <h2 className="text-[21px] font-extrabold text-[#08244D] sm:text-[23px]">More Podcasts &amp; Radio</h2>
                    <p className="mt-0.5 text-[13px] text-[#3F5370]">Earlier podcasts and radio features about Moksha Sewa.</p>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {previous.map((episode) => (
                        <article
                          key={episode.id}
                          className="flex flex-col overflow-hidden rounded-[12px] border border-[#CFD9E6] bg-white p-3.5 shadow-[0_3px_10px_rgba(8,36,77,0.05)]"
                        >
                          <div className="relative aspect-[720/294] w-full overflow-hidden rounded-[8px] bg-[#eef2f6]">
                            <FeedThumb item={episode} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" />
                          </div>

                          <p className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#B88928]">
                            <Headphones className="h-3.5 w-3.5 text-[#08244D]" />
                            <span>{[formatDate(episode.publishedAt), outletOf(episode)].filter(Boolean).join(" · ")}</span>
                          </p>

                          <h3 className="mt-1.5 line-clamp-3 text-[17px] font-extrabold leading-snug text-[#08244D]">{episode.title}</h3>

                          <div className="mt-auto flex items-center gap-3 pt-3.5">
                            <LikeButton item={episode} className="shrink-0 !text-[10.5px] text-[#08244D]" />
                            <ShareButton itemId={episode.id} url={episode.url} title={episode.title} label="Share" copiedText="Link copied" className="size-[26px] shrink-0" />
                            {open(
                              episode,
                              "inline-flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[7px] border border-[#08244D]/70 bg-white text-[13px] font-bold text-[#08244D] transition hover:bg-[#F3F7FB]",
                              <>
                                <span>Listen to Episode</span>
                                {playsHere(episode) ? <Play className="h-3.5 w-3.5 fill-current" /> : <ExternalLink className="h-3.5 w-3.5" />}
                              </>,
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                )}
                {backLink}
              </div>
            </section>
          </>
        ) : (
          <section className="py-12">
            <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
              <p className="text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#B88928]">PODCASTS &amp; RADIO</p>
              <h1 className="mt-1.5 text-[30px] font-extrabold text-[#08244D]">No podcast or radio feature yet</h1>
              <p className="mt-2 max-w-[560px] text-[15px] text-[#3F5370]">
                Podcasts and radio features about Moksha Sewa will appear here as soon as they are published.
              </p>
              {backLink}
            </div>
          </section>
        )}
      </main>

      <Footer />
      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
