"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiSearch, FiChevronDown, FiArrowRight, FiLink2, FiCheck, FiX, FiExternalLink } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { useMediaFeed } from "@/lib/mediaFeed";
import { byPosition, formatDate, type MediaFeed, type MediaItem, type MediaSection } from "@/lib/mediaFeed.core";
import { FeedThumb, languageOf, languagesOf, openLabel, outletOf } from "./feedItem";
import { LikeButton } from "@/components/page-features/media-social/LikeButton";
import { trackShare } from "@/lib/mediaEngage";

// A Media View All page of news reports (/online-news: Digital News, /business-media: Business Media). Its reports
// are what Admin → Media Feed approved for that section, read on every visit; the language filter lists only the
// languages the reports have. "Read Report" shows the summary and opens the publisher's page.

export interface NewsReportsCopy {
  /** the Media Feed section listed here */
  section: MediaSection;
  /** this page's path, for the share links ("/online-news") */
  path: string;
  /** the reports' section id (the hero button and /media's View All jump to it) */
  anchor: string;
  heroImage: string;
  heroAlt: string;
  eyebrow: string;
  titleLines: [string, string];
  intro: string;
  heroButton: string;
  heading: string;
  subheading: string;
  /** "online news reports" (empty state, filter text) */
  noun: string;
  /** the cards' picture shape */
  aspect: string;
}

const ALL = "All languages";
const PAGE_SIZE = 12;
const SITE = "https://mokshasewa.org";

export default function NewsReportsPage({ initialFeed, copy }: { initialFeed: MediaFeed; copy: NewsReportsCopy }) {
  const feed = useMediaFeed(initialFeed);
  const reports = useMemo(() => [...feed.sections[copy.section]].sort(byPosition), [feed, copy.section]);
  const languages = useMemo(() => languagesOf(reports), [reports]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState(ALL);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<MediaItem | null>(null);
  // "Read Report": straight to the publisher's page in a new tab (counted; a removed page opens our saved copy)
  const openReport = (report: MediaItem) => {
    window.open(report.url, "_blank", "noopener,noreferrer");
  };

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (selectedLanguage !== ALL && languageOf(report) !== selectedLanguage) return false;
      return !q || [report.title, outletOf(report), report.summary ?? ""].some((text) => text.toLowerCase().includes(q));
    });
  }, [reports, searchQuery, selectedLanguage]);

  // a shared link (…#<report id>) opens that report's card, even when it is past the first page
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const index = id ? reports.findIndex((r) => r.id === id) : -1;
    if (index < 0) return;
    const timer = window.setTimeout(() => {
      if (index >= PAGE_SIZE) setShown((n) => Math.max(n, index + 1));
      window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    }, 50);
    return () => window.clearTimeout(timer);
  }, [reports]);

  // Esc closes the report
  useEffect(() => {
    if (!activeReport) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveReport(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeReport]);

  const shareUrl = (id: string) => `${typeof window !== "undefined" ? window.location.origin : SITE}${copy.path}#${id}`;

  const handleCopyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(shareUrl(id));
      trackShare(id, "copy");
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // the browser refused the clipboard: nothing to do
    }
  };

  // the live site's address (the same on the server and in the browser, so the page hydrates cleanly)
  const whatsAppHref = (report: MediaItem) =>
    `https://wa.me/?text=${encodeURIComponent(`${report.title} - ${outletOf(report)} | ${SITE}${copy.path}#${report.id}`)}`;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage(ALL);
    setShown(PAGE_SIZE);
  };

  const dateLine = (report: MediaItem, className: string) => (
    <div className={className}>
      <span className="truncate font-bold text-[#111]">{outletOf(report)}</span>
      {formatDate(report.publishedAt) && (
        <>
          <span aria-hidden="true" className="font-bold text-[#111]">
            |
          </span>
          <span className="shrink-0 font-medium text-[#7a4a1e]">{formatDate(report.publishedAt)}</span>
        </>
      )}
    </div>
  );

  return (
    <div className="overflow-x-clip bg-[#F8FAFC] text-[#111]">
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#052246]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_35%,#0A3A70_0%,#052246_58%,#041A36_100%)]"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[62%]"
          style={{
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 14%, rgba(0,0,0,0.85) 26%, #000 36%)",
            maskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 14%, rgba(0,0,0,0.85) 26%, #000 36%)",
          }}
        >
          <Image src={copy.heroImage} alt={copy.heroAlt} fill priority sizes="(max-width: 1024px) 100vw, 62vw" className="object-cover object-left" />
        </div>
        {/* Phones and tablets: the photo sits under the text, so darken it for readable copy. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,34,70,0.9)_0%,rgba(5,34,70,0.72)_62%,rgba(5,34,70,0.4)_100%)] lg:hidden"
        />

        <div className="relative z-10 mx-auto max-w-[1260px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-[72px]">
          <div className="max-w-[580px]">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E3B652] sm:text-[13px]">{copy.eyebrow}</p>
            <h1 className="mt-2.5 text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white sm:text-[40px] lg:text-[42px]">
              {copy.titleLines[0]}
              <br />
              {copy.titleLines[1]}
            </h1>
            <p className="mt-3.5 max-w-[440px] text-[15px] leading-[1.5] text-[#E2EAF4] sm:text-[17px]">{copy.intro}</p>
            {reports.length > 0 && (
              <div className="mt-6">
                <a
                  href={`#${copy.anchor}`}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-[#E3B652] px-5 py-2.5 text-[14px] font-semibold text-[#0A1D37] shadow-sm transition-colors hover:bg-[#D5A73E]"
                >
                  <span>{copy.heroButton}</span>
                  <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reports */}
      <section id={copy.anchor} className="mx-auto max-w-[1260px] scroll-mt-28 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span aria-hidden="true" className="mb-2 block h-[4px] w-14 rounded-full bg-[#D48817]" />
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[#111] sm:text-[26px]">{copy.heading}</h2>
            <p className="mt-1 text-[14px] leading-[1.45] text-[#333]">
              {copy.subheading}
              {reports.length > 0 && ` ${reports.length} report${reports.length === 1 ? "" : "s"}.`}
            </p>
          </div>

          {reports.length > 0 && (
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <label className="relative flex items-center">
                <span className="sr-only">Search headlines or publishers</span>
                <FiSearch className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShown(PAGE_SIZE);
                  }}
                  placeholder="Search headlines or publishers"
                  className="w-full rounded-full border border-[#CBD5E1] bg-white py-2 pl-10 pr-4 text-[13.5px] text-[#111] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors placeholder:text-[#64748B] focus:border-[#0A2342] sm:w-[270px]"
                />
              </label>

              {languages.length > 1 && (
                <div className="relative">
                  <label htmlFor={`${copy.anchor}-language`} className="sr-only">
                    Filter by language
                  </label>
                  <select
                    id={`${copy.anchor}-language`}
                    value={selectedLanguage}
                    onChange={(e) => {
                      setSelectedLanguage(e.target.value);
                      setShown(PAGE_SIZE);
                    }}
                    className="w-full cursor-pointer appearance-none rounded-full border border-[#CBD5E1] bg-white py-2 pl-4 pr-9 text-[13.5px] font-medium text-[#111] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors focus:border-[#0A2342] sm:w-auto"
                  >
                    <option value={ALL}>{ALL}</option>
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" aria-hidden="true" />
                </div>
              )}
            </div>
          )}
        </div>

        {reports.length === 0 ? (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-10 text-center">
            <p className="text-[15px] font-medium text-[#333]">New {copy.noun} will appear here soon.</p>
            <Link href="/media" className="mt-3 inline-block text-[13.5px] font-semibold text-[#111] underline underline-offset-4">
              See all our media coverage
            </Link>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-10 text-center">
            <p className="text-[15px] font-medium text-[#333]">No matching {copy.noun} found.</p>
            <button type="button" onClick={resetFilters} className="mt-3 cursor-pointer text-[13.5px] font-semibold text-[#111] underline underline-offset-4">
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredReports.slice(0, shown).map((report) => {
                const isCopied = copiedId === report.id;
                return (
                  <article
                    key={report.id}
                    id={report.id}
                    className="flex scroll-mt-32 flex-col overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
                  >
                    <button
                      type="button"
                      onClick={() => openReport(report)}
                      aria-label={`Read: ${report.title}`}
                      className={`relative ${copy.aspect} w-full cursor-pointer overflow-hidden rounded-[12px] bg-[#F1F5F9]`}
                    >
                      <FeedThumb item={report} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                    </button>

                    <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-3">
                      {dateLine(report, "mb-1.5 flex min-w-0 items-center gap-x-1.5 whitespace-nowrap text-[11.5px] leading-snug")}
                      <h3 className="mb-2 line-clamp-3 text-[14.5px] font-semibold leading-[1.32] text-[#111]">{report.title}</h3>

                      <div className="mt-auto">
                        <button
                          type="button"
                          onClick={() => openReport(report)}
                          className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-bold text-[#111] transition-colors hover:text-[#1E3A8A]"
                        >
                          <span>Read Report</span>
                          <FiArrowRight className="h-3 w-3 stroke-[2.25]" aria-hidden="true" />
                        </button>

                        <div className="flex w-full items-center justify-between pt-0.5 text-[10.5px] font-semibold text-[#111]">
                          <LikeButton item={report} className="!text-[10.5px]" />

                          <span aria-hidden="true" className="h-3.5 w-[1.5px] bg-[#111]" />

                          <a
                            href={whatsAppHref(report)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackShare(report.id, "whatsapp")}
                            className="inline-flex items-center gap-2 py-0.5 transition-colors hover:text-[#1E3A8A]"
                          >
                            <FaWhatsapp className="h-5 w-5 text-[#25D366]" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>

                          <span aria-hidden="true" className="h-3.5 w-[1.5px] bg-[#111]" />

                          <button
                            type="button"
                            onClick={() => handleCopyLink(report.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 py-0.5 transition-colors hover:text-[#1E3A8A]"
                          >
                            {isCopied ? (
                              <>
                                <FiCheck className="h-[17px] w-[17px] text-[#16A34A]" aria-hidden="true" />
                                <span className="text-[#16A34A]">Copied</span>
                              </>
                            ) : (
                              <>
                                <FiLink2 className="h-[17px] w-[17px] -rotate-45 text-[#111]" aria-hidden="true" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {filteredReports.length > shown && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + PAGE_SIZE)}
                  className="cursor-pointer rounded-[8px] border border-[#0A2342] bg-white px-5 py-2 text-[13.5px] font-bold text-[#111] transition hover:bg-[#0A2342] hover:text-white"
                >
                  Show more ({filteredReports.length - shown} more)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Report Preview Modal */}
      {activeReport && (
        <div
          className="fixed inset-0 z-[2147483000] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${copy.anchor}-modal-title`}
          onClick={() => setActiveReport(null)}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[12px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[640/260] w-full bg-[#F1F5F9]">
              <FeedThumb item={activeReport} sizes="(max-width: 640px) 100vw, 512px" />
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                aria-label="Close report summary"
                className="absolute right-3 top-3 cursor-pointer rounded-full bg-white/90 p-1.5 text-[#111] shadow hover:bg-white"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              {dateLine(activeReport, "flex min-w-0 items-center gap-2 text-[12px]")}
              <h3 id={`${copy.anchor}-modal-title`} className="mt-2 text-[20px] font-bold leading-snug text-[#111]">
                {activeReport.title}
              </h3>
              {activeReport.archived && (
                <p className="mt-2 text-[12.5px] text-[#7a4a1e]">The publisher removed the original page; the link opens a saved copy from the Internet Archive.</p>
              )}
              {activeReport.summary && <p className="mt-3 text-[14.5px] leading-relaxed text-[#333]">{activeReport.summary}</p>}
              <a
                href={activeReport.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-[8px] bg-[#E3B652] px-4 py-2 text-[13.5px] font-semibold text-[#0A1D37] transition-colors hover:bg-[#D5A73E]"
              >
                {openLabel(activeReport, "Read")} <FiExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
