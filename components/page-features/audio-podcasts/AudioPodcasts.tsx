"use client";

import Image from "next/image";
import { useState } from "react";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import {
  AUDIO_PODCASTS_HERO,
  FEATURED_AUDIO_COVERAGE,
  RELATED_COVERAGE,
  type CoverageCardItem,
} from "@/lib/audioPodcasts";

type ModalItem = {
  badge: string;
  outlet: string;
  headline: string;
  meta?: string;
  summary: string;
  image: string;
};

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

export default function AudioPodcasts() {
  const [copied, setCopied] = useState(false);
  const [modalItem, setModalItem] = useState<ModalItem | null>(null);

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "https://mokshasewa.org/audio-podcasts";
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${FEATURED_AUDIO_COVERAGE.title} — ${shareUrl}`
  )}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const topRowCards = RELATED_COVERAGE.slice(0, 8);
  const bottomRowCards = RELATED_COVERAGE.slice(8);

  const renderCoverageCard = (item: CoverageCardItem) => (
    <article
      key={item.id}
      className="group flex flex-col rounded-xl border border-[#c8d4e3] bg-white p-3 shadow-[0_3px_12px_-8px_rgba(8,36,84,0.2)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#9fb3ce] hover:shadow-[0_10px_22px_-12px_rgba(8,36,84,0.22)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#eef2f6]">
        <Image
          src={item.image}
          alt={`${item.outlet} — ${item.headline}`}
          fill
          unoptimized
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 94vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-2 left-2 rounded-[5px] bg-[#f3c452] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#141c2f] shadow-xs">
          {item.badge}
        </span>
      </div>

      <h3 className="mt-2.5 text-[14.5px] leading-snug font-semibold text-[#082454]">
        {item.outlet}
      </h3>

      <p className="mt-0.5 flex-1 text-[12.5px] leading-[1.4] text-[#334155]">
        {item.headline}
      </p>

      <div className="mt-3">
        <button
          type="button"
          onClick={() =>
            setModalItem({
              badge: item.badge,
              outlet: item.outlet,
              headline: item.headline,
              summary: item.summary,
              image: item.image,
            })
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-[7px] bg-[#0d2d58] px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-[#081f3f]"
        >
          <span>{item.ctaLabel}</span>
          <ArrowIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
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
                  Listen to audio coverage and conversations{" "}
                  <br className="hidden sm:inline" />
                  about advance funeral planning.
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
                className="object-cover object-right"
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

            <div className="group mt-4 rounded-2xl border border-[#c8d4e3] bg-white p-4 shadow-[0_6px_24px_-16px_rgba(8,36,84,0.28)] transition-all duration-300 ease-out hover:border-[#9fb3ce] hover:shadow-[0_12px_28px_-14px_rgba(8,36,84,0.24)] sm:p-5 lg:p-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-[310px_1fr] md:items-center lg:grid-cols-[350px_1fr] lg:gap-7 xl:grid-cols-[380px_1fr]">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0e1f3a]">
                  <Image
                    src={FEATURED_AUDIO_COVERAGE.image}
                    alt={FEATURED_AUDIO_COVERAGE.imageAlt}
                    fill
                    unoptimized
                    sizes="(min-width: 1280px) 380px, (min-width: 768px) 350px, 100vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-col">
                  <p className="text-[13px] sm:text-[13.5px]">
                    <span className="font-semibold text-[#082454]">{FEATURED_AUDIO_COVERAGE.outlet}</span>{" "}
                    <span className="mx-1.5 text-[#94a3b8]">|</span>{" "}
                    <span className="text-[#475569]">{FEATURED_AUDIO_COVERAGE.date}</span>
                  </p>

                  <h3 className="mt-1.5 text-[20px] leading-snug font-semibold text-[#082454] sm:text-[24px]">
                    {FEATURED_AUDIO_COVERAGE.title}
                  </h3>

                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#1e293b]">
                    {FEATURED_AUDIO_COVERAGE.language}
                  </p>

                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#334155] sm:text-[14.5px]">
                    {FEATURED_AUDIO_COVERAGE.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="rounded-[5px] bg-[#f8da8c] px-2.5 py-0.5 text-[12px] font-semibold text-[#082454] tabular-nums">
                      {FEATURED_AUDIO_COVERAGE.duration}
                    </span>{" "}
                    <span className="text-[13px] text-[#475569]">
                      {FEATURED_AUDIO_COVERAGE.segmentLabel}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setModalItem({
                          badge: `${FEATURED_AUDIO_COVERAGE.duration} • ${FEATURED_AUDIO_COVERAGE.language}`,
                          outlet: FEATURED_AUDIO_COVERAGE.outlet,
                          headline: FEATURED_AUDIO_COVERAGE.title,
                          meta: `${FEATURED_AUDIO_COVERAGE.date} • ${FEATURED_AUDIO_COVERAGE.segmentLabel}`,
                          summary: FEATURED_AUDIO_COVERAGE.summary,
                          image: FEATURED_AUDIO_COVERAGE.image,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0d2d58] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#081f3f] active:scale-[0.99] sm:text-[13.5px]"
                    >
                      <span>{FEATURED_AUDIO_COVERAGE.ctaLabel}</span>
                      <ExternalBoxIcon className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex items-center gap-3.5 text-[13px] font-medium text-[#1e293b]">
                      <a
                        href={whatsappShareHref}
                        target="_blank"
                        rel="noopener noreferrer"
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
          </div>
        </section>

        {/* 3. Related Videos & Articles (Rows 1-2: 4 cols, Row 3: 3 cols matching mockup) */}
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

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:w-[86%] lg:grid-cols-3">
              {bottomRowCards.map(renderCoverageCard)}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Clean Preview Modal when any Watch / Listen / Read button is clicked */}
      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalItem.headline}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06152e]/65 p-4 backdrop-blur-xs"
          onClick={() => setModalItem(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#c8d4e3] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#092044]">
              <Image
                src={modalItem.image}
                alt={modalItem.headline}
                fill
                unoptimized
                sizes="520px"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-md bg-[#f3c452] px-3 py-1 text-xs font-semibold text-[#141c2f]">
                {modalItem.badge}
              </span>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-wide text-[#082454] uppercase">
                {modalItem.outlet}
              </p>
              <h3 className="mt-1 text-xl font-semibold text-[#082454]">{modalItem.headline}</h3>
              {modalItem.meta && (
                <p className="mt-1 text-xs font-medium text-[#53647d]">{modalItem.meta}</p>
              )}
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">{modalItem.summary}</p>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  className="cursor-pointer rounded-lg bg-[#0d2d58] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#081f3f]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
