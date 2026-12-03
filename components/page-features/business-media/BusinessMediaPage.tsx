"use client";

import React, { useMemo, useState } from "react";
import { FiSearch, FiChevronDown, FiArrowRight, FiLink2, FiCheck } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Image from "next/image";
import { FeedThumb, languageOf, languagesOf, outletOf } from "@/components/page-features/media/feedItem";
import { useMediaFeed } from "@/lib/mediaFeed";
import { formatDate, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";

// /business-media: the Business Media reports approved in Admin → Media Feed (an outlet on its Business list, or one
// an admin put in Business Media). Each card opens the report on the publisher's site.

export default function BusinessMediaPage({ initialFeed }: { initialFeed: MediaFeed }) {
  const reports = useMediaFeed(initialFeed).sections.business;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All languages");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const languages = useMemo(() => languagesOf(reports), [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesLanguage = selectedLanguage === "All languages" || languageOf(report) === selectedLanguage;
      const matchesQuery = !q || report.title.toLowerCase().includes(q) || outletOf(report).toLowerCase().includes(q);
      return matchesLanguage && matchesQuery;
    });
  }, [reports, searchQuery, selectedLanguage]);

  const handleCopyLink = async (report: MediaItem) => {
    try {
      await navigator.clipboard.writeText(report.url);
      setCopiedId(report.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === report.id ? null : prev));
      }, 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  const getWhatsAppHref = (report: MediaItem) => {
    const text = `${report.title} - ${outletOf(report)} | ${report.url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#052246]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_35%,#0A3A70_0%,#052246_58%,#041A36_100%)]"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[62%]"
          style={{
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 14%, rgba(0,0,0,0.85) 26%, #000 36%)",
            maskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 14%, rgba(0,0,0,0.85) 26%, #000 36%)",
          }}
        >
          <Image
            src="/images/business-media/hero-banner.webp?v=3"
            alt="Moksha Sewa in Business Media"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 62vw"
            className="object-cover object-left"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-[72px]">
          <div className="max-w-[580px]">
            <p className="text-[12px] sm:text-[14px] font-semibold uppercase tracking-[0.14em] text-[#E3B652]">
              BUSINESS MEDIA COVERAGE
            </p>
            <h1 className="mt-2.5 text-[32px] sm:text-[40px] lg:text-[42px] font-bold leading-[1.12] tracking-[-0.02em] text-white">
              Moksha Sewa in
              <br />
              Business Media
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[17px] leading-[1.5] text-[#E2EAF4]">
              Explore how business publications covered
              <br className="hidden sm:inline" /> Moksha Sewa and its work.
            </p>
            <div className="mt-6">
              <a
                href="#business-reports"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#E3B652] px-5 py-2.5 text-[14px] font-semibold text-[#0A1D37] shadow-sm transition-colors hover:bg-[#D5A73E]"
              >
                <span className="text-[14px] font-bold">Browse Business Reports</span>
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Business Media Reports Section */}
      <section
        id="business-reports"
        className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
      >
        {/* Header + Filter Controls */}
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.015em] text-[#0F172A]">
              Business Media Reports
            </h2>
            <p className="mt-1 text-[14px] text-[#475569]">
              Read coverage from business and startup publishers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <label className="relative flex items-center">
              <span className="sr-only">Search headlines or publishers</span>
              <FiSearch
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines or publishers"
                className="w-full sm:w-[270px] rounded-full border border-[#CBD5E1] bg-white py-2 pl-10 pr-4 text-[13.5px] text-[#0F172A] placeholder:text-[#64748B] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors focus:border-[#0A2342]"
              />
            </label>

            <div className="relative">
              <label htmlFor="business-media-language" className="sr-only">
                Filter by language
              </label>
              <select
                id="business-media-language"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full sm:w-auto appearance-none rounded-full border border-[#CBD5E1] bg-white py-2 pl-4 pr-9 text-[13.5px] font-medium text-[#1E293B] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors focus:border-[#0A2342] cursor-pointer"
              >
                <option value="All languages">All languages</option>
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <FiChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Reports Grid */}
        {filteredReports.length === 0 ? (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-10 text-center">
            <p className="text-[15px] font-medium text-[#334155]">
              {reports.length ? "No matching business media reports found." : "Business media reports about Moksha Sewa will appear here as soon as they are published."}
            </p>
            {reports.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedLanguage("All languages");
              }}
              className="mt-3 text-[13.5px] font-semibold text-[#0A2342] underline underline-offset-4"
            >
              Reset filters
            </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredReports.map((report) => {
              const isCopied = copiedId === report.id;
              return (
                <article
                  key={report.id}
                  id={report.id}
                  className="flex flex-col overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-shadow hover:shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[#F1F5F9]">
                    <FeedThumb item={report} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                  </div>

                  <div className="flex flex-1 flex-col px-3.5 pt-3 pb-3.5">
                    <div className="mb-1.5 flex items-center gap-x-1.5 whitespace-nowrap text-[11.5px] font-semibold leading-snug">
                      <span className="truncate font-bold text-[#0B2347]">{outletOf(report)}</span>
                      <span aria-hidden="true" className="font-bold text-[#0B2347]">
                        |
                      </span>
                      <span className="shrink-0 font-medium text-[#8B5A2B]">{formatDate(report.publishedAt)}</span>
                    </div>

                    <h3 className="mb-2 line-clamp-3 text-[15.5px] font-semibold leading-[1.32] text-[#0B2347]" title={report.title}>
                      {report.title}
                    </h3>

                    <div className="mt-auto">
                      <a
                        href={report.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mb-2 inline-flex items-center gap-2 text-[13.5px] font-bold text-[#0B2347] transition-colors hover:text-[#1E3A8A]"
                      >
                        <span>Read Report</span>
                        <FiArrowRight className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                      </a>

                      <div className="flex w-full items-center justify-between pt-0.5 text-[12.5px] font-bold text-[#0B2347]">
                        <a
                          href={getWhatsAppHref(report)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 py-0.5 transition-colors hover:text-[#1E3A8A]"
                        >
                          <FaWhatsapp className="h-5 w-5 text-[#25D366]" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>

                        <span aria-hidden="true" className="h-3.5 w-[1.5px] bg-[#0B2347]" />

                        <button
                          type="button"
                          onClick={() => handleCopyLink(report)}
                          className="inline-flex items-center gap-1.5 py-0.5 transition-colors hover:text-[#1E3A8A] cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <FiCheck className="h-[17px] w-[17px] text-[#16A34A]" aria-hidden="true" />
                              <span className="text-[#16A34A]">Copied</span>
                            </>
                          ) : (
                            <>
                              <FiLink2 className="h-[17px] w-[17px] -rotate-45 text-[#0B2347]" aria-hidden="true" />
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
        )}
      </section>

    </div>
  );
}
