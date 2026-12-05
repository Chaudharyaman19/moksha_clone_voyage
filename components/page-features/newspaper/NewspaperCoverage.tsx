"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Link2, Search } from "lucide-react";
import { useLenis } from "lenis/react";
import { FeedThumb, languageOf, languagesOf, outletOf } from "@/components/page-features/media/feedItem";
import { useMediaFeed } from "@/lib/mediaFeed";
import { formatDate, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";
import { LikeButton } from "@/components/page-features/media-social/LikeButton";
import { trackShare } from "@/lib/mediaEngage";

// /moksha-in-the-newspapers: the Newspaper reports approved in Admin → Media Feed (an outlet on its Newspapers list,
// or one an admin put in Newspapers). Each card opens the report on the paper's site.

function WhatsAppIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.03 2C6.51 2 2.02 6.49 2.02 12c0 1.77.46 3.5 1.34 5.02L2 22l5.11-1.34A9.96 9.96 0 0 0 12.03 22c5.52 0 10-4.49 10-10s-4.48-10-10-10Zm5.82 14.12c-.25.7-1.44 1.34-1.99 1.42-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.37-5.16-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.61.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.41-.25.69-.15.28.1 1.78.84 2.08.99.3.15.51.23.58.35.08.13.08.73-.17 1.43Z" />
    </svg>
  );
}

export default function NewspaperCoverage({ initialFeed }: { initialFeed: MediaFeed }) {
  const reports = useMediaFeed(initialFeed).sections.newspaper;
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<string>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const languages = useMemo(() => languagesOf(reports), [reports]);
  const lenis = useLenis();

  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash) return;
    lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [lenis]);

  const filteredReports = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((item) => {
      const matchesLang = language === "All" || languageOf(item) === language;
      const matchesQuery = !q || item.title.toLowerCase().includes(q) || outletOf(item).toLowerCase().includes(q);
      return matchesLang && matchesQuery;
    });
  }, [reports, query, language]);

  const handleCopyLink = async (item: MediaItem) => {
    const url = item.url;
    try {
      await navigator.clipboard.writeText(url);
      trackShare(item.id, "copy");
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsAppShare = (item: MediaItem) => {
    const text = `${item.title} — ${outletOf(item)} (${formatDate(item.publishedAt)})\n${item.url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    trackShare(item.id, "whatsapp");
  };

  return (
    <main
      className="min-h-screen overflow-x-clip bg-[#F7F8FA] pt-[112px] font-sans text-[#08244D]"
      data-stage=""
      data-no-accent=""
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#04233B] min-h-[260px] sm:min-h-[300px] flex items-center">
        <div
          className="absolute inset-y-0 right-0 w-full md:w-[68%] bg-cover bg-[position:right_bottom] bg-no-repeat"
          style={{ backgroundImage: "url('/images/newspaper/hero-newspaper.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #04233B 0%, #04233B 34%, rgba(4,35,59,0.92) 45%, rgba(4,35,59,0.4) 60%, rgba(4,35,59,0.03) 80%, rgba(4,35,59,0) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 py-8 sm:py-10">
          <div className="max-w-[460px]">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#E6BE6C] mb-2">
              NEWSPAPER COVERAGE
            </p>
            <h1 className="text-[34px] sm:text-[40px] lg:text-[44px] font-extrabold leading-[1.08] tracking-tight text-white mb-3">
              Moksha in the
              <br />
              Newspapers
            </h1>
            <p className="text-[14.5px] sm:text-[15.5px] leading-[1.45] text-white/90 mb-5 max-w-[370px]">
              Read newspaper coverage of Moksha Sewa.
            </p>
            <a
              href="#newspaper-reports"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[#E8BF6C] px-5 py-2.5 text-[14px] font-bold text-[#04233B] shadow-sm transition hover:brightness-105"
            >
              <span>Browse Newspaper Reports</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Newspaper Reports Grid Section */}
      <section
        id="newspaper-reports"
        className="scroll-mt-28 mx-auto w-full max-w-7xl px-5 sm:px-8 py-4"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-[24px] sm:text-[27px] font-extrabold text-[#08244D] tracking-tight leading-tight">
              Newspaper Reports
            </h2>
            <p className="text-[13.5px] text-[#4E5D70] mt-1">
              Explore reports from newspaper publishers&apos; online editions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-[260px]">
              <Search className="w-3.5 h-3.5 text-[#4B5563] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headlines or publishers"
                aria-label="Search headlines or publishers"
                className="w-full bg-white border border-[#D7DCE3] rounded-[7px] pl-8 pr-3 py-1.5 text-[12.5px] text-[#0A2240] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0B284E] transition-colors"
              />
            </div>

            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Filter by language"
                className="w-full sm:w-auto appearance-none bg-white border border-[#D7DCE3] rounded-[7px] pl-3 pr-8 py-1.5 text-[12.5px] font-medium text-[#0A2240] cursor-pointer focus:outline-none focus:border-[#0B284E] transition-colors"
              >
                <option value="All">All languages</option>
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#4B5563] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="bg-white border border-[#E2E6EC] rounded-[10px] py-10 px-6 text-center">
            <p className="text-[15px] font-semibold text-[#0A2240]">
              {reports.length ? "No matching newspaper reports found" : "Newspaper reports about Moksha Sewa will appear here as soon as they are published."}
            </p>
            {reports.length > 0 && (
              <p className="text-[13px] text-[#5B6878] mt-1">Try clearing your search or switching the language filter.</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {filteredReports.map((item) => (
              <article
                key={item.id}
                id={item.id}
                className="bg-white border border-[#E2E6EC] rounded-[9px] overflow-hidden shadow-[0_1px_4px_rgba(11,40,78,0.04)] hover:shadow-[0_4px_14px_rgba(11,40,78,0.08)] transition-shadow flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAEFF5]">
                  <FeedThumb item={item} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
                </div>

                <div className="p-3.5 flex flex-col flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] leading-tight mb-1.5 whitespace-nowrap overflow-hidden">
                    <span className="font-semibold text-[#1B3A61] truncate">{outletOf(item)}</span>
                    <span className="text-[#CBD5E1] shrink-0">|</span>
                    <span className="text-[#8C6D3B] font-medium shrink-0">{formatDate(item.publishedAt)}</span>
                  </div>

                  <h3 className="line-clamp-3 text-[14px] font-bold text-[#08244D] leading-[1.35] tracking-tight mb-3 min-h-[38px]" title={item.title}>
                    {item.title}
                  </h3>

                  <div className="mt-auto">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0B284E] hover:text-[#1D4E89] transition-colors mb-2"
                    >
                      <span>Read Report</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>

                    <div className="pt-2 border-t border-[#F0F2F5] flex items-center gap-2.5 text-[11px] text-[#374151]">
                      <LikeButton item={item} className="text-[11px] text-[#374151]" />

                      <span className="text-[#D1D5DB]">|</span>

                      <button
                        type="button"
                        onClick={() => handleWhatsAppShare(item)}
                        className="inline-flex items-center gap-1 hover:text-[#15803D] transition-colors cursor-pointer"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>WhatsApp</span>
                      </button>

                      <span className="text-[#D1D5DB]">|</span>

                      <button
                        type="button"
                        onClick={() => void handleCopyLink(item)}
                        className="inline-flex items-center gap-1 hover:text-[#0B284E] transition-colors cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#15803D]" />
                            <span className="text-[#15803D] font-medium">Copied</span>
                          </>
                        ) : (
                          <>
                            <Link2 className="w-3.5 h-3.5 text-[#4B5563]" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}
