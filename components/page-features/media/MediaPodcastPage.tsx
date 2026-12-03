"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Headphones, Pause, Play } from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { MEDIA_IMAGES } from "./mediaData";

interface PreviousEpisodeItem {
  id: string;
  date: string;
  title: string;
  image: string;
  imageAlt: string;
  summary: string;
}

const PREVIOUS_EPISODES: PreviousEpisodeItem[] = [
  {
    id: "rbi-cards",
    date: "28 Nov 2026",
    title: "RBI consolidates card payment rules",
    image: MEDIA_IMAGES.podcastEpRbi,
    imageAlt: "Contactless blue credit card hovering over card payment terminal",
    summary: "Daily fintech digest covering updated card network and tokenization directives.",
  },
  {
    id: "bharatgen-patram",
    date: "27 Nov 2026",
    title: "BharatGen launches Patram 1.5",
    image: MEDIA_IMAGES.podcastEpBharatgen,
    imageAlt: "Illuminated sovereign AI processor chip on blue circuit board",
    summary: "India's foundational AI vision-language model update for document intelligence.",
  },
  {
    id: "phonepe-ipo",
    date: "26 Nov 2026",
    title: "PhonePe resumes IPO process",
    image: MEDIA_IMAGES.podcastEpPhonepe,
    imageAlt: "Hands holding smartphone displaying market growth chart over financial sheets",
    summary: "Digital payments leader restarts domestic listing preparations and regulatory filings.",
  },
];

function formatMmSs(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function MediaPodcastPage() {
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [stopAfterStory, setStopAfterStory] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(6 * 60 + 19);
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>("main");

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (stopAfterStory && prev >= 8 * 60 + 45) {
          setIsPlaying(false);
          return 6 * 60 + 19;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, stopAfterStory]);

  const activePrevEpisode = PREVIOUS_EPISODES.find((ep) => ep.id === activeEpisodeId) ?? null;

  const handleMainPlayToggle = () => {
    if (activeEpisodeId !== "main") {
      setActiveEpisodeId("main");
      setElapsedSec(6 * 60 + 19);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleEpisodeListen = (epId: string) => {
    if (activeEpisodeId === epId && isPlaying) {
      setIsPlaying(false);
      return;
    }
    setActiveEpisodeId(epId);
    setElapsedSec(0);
    setIsPlaying(true);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F7F9FC] font-sans text-[#08244D]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* Subtle Design Preview Strip */}
        <div className="border-b border-[#DFE6EF] bg-[#EEF2F7] px-4 py-1.5 text-center text-[12px] font-medium text-[#3F5370]">
          <span className="inline-flex items-center gap-1.5">
            <ExternalLink className="h-3.5 w-3.5 text-[#08244D]" />
            <span>Design preview · Opens on Product Growth in a new tab</span>
          </span>
        </div>

        {/* ═══════════════════════════════════════════════════════
         * 1. HERO — AUDIO NEWS BRIEF & DARK PLAYER CARD
         * ═══════════════════════════════════════════════════════ */}
        <section className="border-b border-[#DCE4EE] bg-white py-5 sm:py-6">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1fr_410px] xl:gap-9">
            {/* Left Copy — larger eyebrow/meta typography with tight, balanced vertical rhythm */}
            <div className="flex flex-col justify-center gap-4 py-1 sm:gap-5">
              <div>
                <p className="text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#B88928] sm:text-[16px]">
                  AUDIO NEWS BRIEF
                </p>
                <p className="mt-1.5 text-[17.5px] font-semibold text-[#3F5370] sm:text-[19px]">
                  Product Growth AI · 29 November 2026
                </p>
              </div>

              <div>
                <h1 className="text-[34px] font-extrabold leading-[1.08] tracking-tight text-[#08244D] sm:text-[42px] lg:text-[44px]">
                  Pre-booked funeral services emerge as a new business in India
                </h1>
                <p className="mt-3 text-[16.5px] font-medium text-[#3F5370] sm:text-[18px]">
                  Based on reporting by Inc42.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <span aria-hidden className="h-6 w-[3.5px] rounded-full bg-[#D6A13C]" />
                  <p className="text-[16px] font-bold text-[#08244D] sm:text-[17.5px]">
                    Moksha Voyage segment starts at 06:19.
                  </p>
                </div>

                {activeEpisodeId === "main" && isPlaying && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#EDF3FB] px-3 py-1 text-[12px] font-bold text-[#08244D]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#D6A13C]" />
                    Playing {language === "en" ? "English" : "हिंदी"} audio · {formatMmSs(elapsedSec)}
                  </p>
                )}
              </div>
            </div>

            {/* Right Navy Audio Player Card — compact & centered inner controls */}
            <div className="overflow-hidden rounded-[14px] bg-[#082348] text-white shadow-[0_14px_30px_rgba(8,36,77,0.16)]">
              <div className="relative aspect-[992/392] w-full overflow-hidden">
                <Image
                  src={MEDIA_IMAGES.podcastBriefHero}
                  alt="Podcast condenser microphone and black studio headphones under warm lamp"
                  fill
                  priority
                  quality={95}
                  sizes="(min-width: 1024px) 410px, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="px-5 pb-3.5 pt-3 text-left">
                <div className="flex items-baseline justify-start gap-2.5">
                  <span className="text-[18px] font-extrabold text-white">Arjun &amp; Meera</span>
                  <span aria-hidden className="text-white/30">
                    |
                  </span>
                  <span className="text-[12.5px] font-medium text-[#C5D3E3]">AI hosts</span>
                </div>

                <div className="mt-1 flex items-center justify-start gap-2.5">
                  <span className="rounded-[5px] bg-[#E8C16E] px-2 py-0.5 text-[11px] font-extrabold text-[#08244D]">
                    {activeEpisodeId === "main" && isPlaying ? formatMmSs(elapsedSec) : "06:19"}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#DCE6F2]">Moksha Voyage segment</span>
                </div>

                {/* Language Selector */}
                <div className="mt-2.5 flex items-center justify-start gap-2.5">
                  {[
                    { id: "en" as const, label: "English" },
                    { id: "hi" as const, label: "हिंदी" },
                  ].map((lang) => {
                    const selected = language === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setLanguage(lang.id)}
                        className={`flex h-8 min-w-[104px] items-center justify-start gap-2 rounded-[8px] border px-3 text-[12.5px] font-semibold transition ${
                          selected
                            ? "border-[#8DA6C6] bg-[#12335F] text-white"
                            : "border-[#3E5D86] bg-transparent text-[#DCE6F2] hover:border-[#6A88B0]"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`grid h-3.5 w-3.5 place-items-center rounded-full border ${
                            selected ? "border-white" : "border-[#8DA6C6]"
                          }`}
                        >
                          {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </span>
                        <span>{lang.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Play Button */}
                <button
                  type="button"
                  onClick={handleMainPlayToggle}
                  className="mt-2.5 flex h-[38px] w-full items-center justify-start gap-2.5 rounded-[8px] bg-[#F2C974] px-4 text-[14px] font-extrabold text-[#08244D] transition hover:brightness-105"
                >
                  {activeEpisodeId === "main" && isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" />
                      <span>Pause ({formatMmSs(elapsedSec)})</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      <span>Play from 6:19</span>
                    </>
                  )}
                </button>

                {/* Stop After This Story Toggle */}
                <div className="mt-2 flex items-center justify-start gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={stopAfterStory}
                    aria-label="Stop after this story"
                    onClick={() => setStopAfterStory((prev) => !prev)}
                    className={`relative inline-flex h-[17px] w-[30px] shrink-0 items-center rounded-full border transition ${
                      stopAfterStory
                        ? "border-[#E8C16E] bg-[#E8C16E]/30"
                        : "border-[#8FA8C8] bg-[#0B2A52]"
                    }`}
                  >
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full bg-white transition-transform ${
                        stopAfterStory ? "translate-x-[14px]" : "translate-x-[2px]"
                      }`}
                    />
                  </button>
                  <span className="text-[12px] font-medium text-[#DCE6F2]">Stop after this story</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 2. PREVIOUS EPISODES FROM PRODUCT GROWTH
         * ═══════════════════════════════════════════════════════ */}
        <section className="py-5 sm:py-6">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-[21px] font-extrabold text-[#08244D] sm:text-[23px]">
                  Previous Episodes from Product Growth
                </h2>
                <p className="mt-0.5 text-[13px] text-[#3F5370]">
                  Earlier editions of The 9:15 Brief, separate from Moksha Voyage coverage.
                </p>
              </div>
              {activePrevEpisode && (
                <p className="inline-flex items-center gap-2 rounded-full border border-[#CFD9E6] bg-white px-3 py-1 text-[12px] font-bold text-[#08244D]">
                  <Headphones className="h-3.5 w-3.5 text-[#B88928]" />
                  <span>
                    {isPlaying ? "Playing" : "Paused"}: {activePrevEpisode.title} ({formatMmSs(elapsedSec)})
                  </span>
                </p>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PREVIOUS_EPISODES.map((episode) => {
                const playingThis = activeEpisodeId === episode.id && isPlaying;
                return (
                  <article
                    key={episode.id}
                    className="flex flex-col overflow-hidden rounded-[12px] border border-[#CFD9E6] bg-white p-3.5 shadow-[0_3px_10px_rgba(8,36,77,0.05)]"
                  >
                    <div className="relative aspect-[720/294] w-full overflow-hidden rounded-[8px]">
                      <Image
                        src={episode.image}
                        alt={episode.imageAlt}
                        fill
                        quality={95}
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#B88928]">
                      <Headphones className="h-3.5 w-3.5 text-[#08244D]" />
                      <span>{episode.date}</span>
                    </p>

                    <h3 className="mt-1.5 text-[17px] font-extrabold leading-snug text-[#08244D]">{episode.title}</h3>

                    <div className="mt-auto pt-3.5">
                      <button
                        type="button"
                        onClick={() => handleEpisodeListen(episode.id)}
                        className="inline-flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[7px] border border-[#08244D]/70 bg-white text-[13px] font-bold text-[#08244D] transition hover:bg-[#F3F7FB]"
                      >
                        <span>{playingThis ? "Pause Episode" : "Listen to Episode"}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Bottom Back Link */}
            <div className="mt-6 border-t border-[#CFD9E6] pt-4">
              <Link
                href="/media#podcasts"
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#08244D] transition hover:text-[#C7851B]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Media Archive</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
