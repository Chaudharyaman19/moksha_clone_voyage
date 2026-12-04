"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { FiSearch, FiChevronDown, FiArrowRight, FiLink2, FiCheck, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

export type OnlineNewsLanguage = "English" | "Hindi";

export interface OnlineNewsReport {
  id: string;
  publisher: string;
  date: string;
  headline: string;
  language: OnlineNewsLanguage;
  image: string;
  summary: string;
}

const ONLINE_NEWS_REPORTS: OnlineNewsReport[] = [
  {
    id: "ndtv-india",
    publisher: "NDTV India",
    date: "24 Nov 2026",
    headline: "Moksha Voyage draws attention at the trade fair.",
    language: "English",
    image: "/images/online-news/report-1.webp",
    summary:
      "National news coverage of Moksha Voyage's showcase at the trade fair, highlighting dignified end-of-life planning and family support services.",
  },
  {
    id: "aaj-tak",
    publisher: "Aaj Tak",
    date: "27 Nov 2026",
    headline: "Advance funeral packages spark debate.",
    language: "Hindi",
    image: "/images/online-news/report-2.webp",
    summary:
      "Aaj Tak's digital report exploring public conversation around pre-planned funeral packages and transparent last-rites coordination.",
  },
  {
    id: "india-today",
    publisher: "India Today",
    date: "26 Nov 2026",
    headline: "Delhi startup offers advance funeral packages.",
    language: "English",
    image: "/images/online-news/report-3.webp",
    summary:
      "India Today covers how a Delhi-based initiative helps families plan rituals, logistics, and support services in advance.",
  },
  {
    id: "good-news-today",
    publisher: "Good News Today",
    date: "27 Nov 2026",
    headline: "Planning a final farewell in advance.",
    language: "Hindi",
    image: "/images/online-news/report-4.webp",
    summary:
      "Feature highlighting compassionate end-of-life assistance and how advance planning eases emotional and logistical stress for families.",
  },
  {
    id: "tv9-hindi",
    publisher: "TV9 Hindi",
    date: "Updated 27 Nov 2026",
    headline: "Delhi startup introduces advance funeral planning.",
    language: "Hindi",
    image: "/images/online-news/report-5.webp",
    summary:
      "TV9 Hindi's digital news desk covers the introduction of organized, dignified advance funeral planning services in Delhi NCR.",
  },
  {
    id: "inc42",
    publisher: "Inc42",
    date: "28 Nov 2026",
    headline: "Last Rites, Booked in Advance.",
    language: "English",
    image: "/images/online-news/report-6.webp",
    summary:
      "Inc42 examines the operations, empathy-driven service model, and 24x7 ground coordination behind advance last-rites booking.",
  },
  {
    id: "indian-startup-news",
    publisher: "Indian Startup News",
    date: "27 Nov 2026",
    headline: "Delhi startup offers pre-booked funerals.",
    language: "English",
    image: "/images/online-news/report-7.webp",
    summary:
      "Coverage detailing how Moksha Voyage combines structured planning with dedicated on-ground support for families.",
  },
  {
    id: "startup-pedia",
    publisher: "Startup Pedia",
    date: "27 Nov 2026",
    headline: "Funeral planning packages draw online reactions.",
    language: "English",
    image: "/images/online-news/report-8.webp",
    summary:
      "A roundup of online reactions and discussions sparked by structured funeral planning and Moksha Sewa's humanitarian mission.",
  },
  {
    id: "the-csr-journal",
    publisher: "The CSR Journal",
    date: "24 Nov 2026",
    headline: "From pallbearers to ash immersion.",
    language: "English",
    image: "/images/online-news/report-9.webp",
    summary:
      "In-depth report on comprehensive end-of-life support spanning transportation, cremation rites, and post-cremation immersion.",
  },
  {
    id: "curly-tales",
    publisher: "Curly Tales",
    date: "Updated 27 Nov 2026",
    headline: "An Indian startup offers funeral pre-booking.",
    language: "English",
    image: "/images/online-news/report-10.webp",
    summary:
      "Feature story introducing readers to how pre-booked funeral planning works and why families are considering it.",
  },
  {
    id: "the-north-news",
    publisher: "The North News",
    date: "29 Nov 2026",
    headline: "Want to plan your own funeral while still alive?",
    language: "English",
    image: "/images/online-news/report-11.webp",
    summary:
      "Regional news report exploring changing perspectives on documenting final journey wishes in advance.",
  },
  {
    id: "narad-samvad",
    publisher: "Narad Samvad",
    date: "Updated 24 Nov 2026",
    headline: "Moksha Voyage stall draws attention at IITF.",
    language: "Hindi",
    image: "/images/online-news/report-12.webp",
    summary:
      "Coverage of visitor engagement and awareness conversations at the Moksha Voyage pavilion during IITF.",
  },
];

export default function OnlineNewsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("All languages");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<OnlineNewsReport | null>(null);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ONLINE_NEWS_REPORTS.filter((report) => {
      const matchesLanguage =
        selectedLanguage === "All languages" || report.language === selectedLanguage;
      const matchesQuery =
        !q ||
        report.headline.toLowerCase().includes(q) ||
        report.publisher.toLowerCase().includes(q);
      return matchesLanguage && matchesQuery;
    });
  }, [searchQuery, selectedLanguage]);

  const getShareUrl = (reportId: string) => `https://mokshasewa.org/online-news#${reportId}`;

  const handleCopyLink = async (reportId: string) => {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://mokshasewa.org";
    const url = `${baseUrl}/online-news#${reportId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(reportId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === reportId ? null : prev));
      }, 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  const getWhatsAppHref = (report: OnlineNewsReport) => {
    const text = `${report.headline} - ${report.publisher} | ${getShareUrl(report.id)}`;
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
            src="/images/online-news/hero-banner.webp"
            alt="Moksha Voyage in the News"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 62vw"
            className="object-cover object-left"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-[72px]">
          <div className="max-w-[580px]">
            <p className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#E3B652]">
              DIGITAL NEWS COVERAGE
            </p>
            <h1 className="mt-2.5 text-[32px] sm:text-[40px] lg:text-[42px] font-bold leading-[1.12] tracking-[-0.02em] text-white">
              Moksha Voyage
              <br />
              in the News
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[17px] leading-[1.5] text-[#E2EAF4]">
              Read national and regional news reports
              <br className="hidden sm:inline" /> on Moksha Voyage and Moksha Sewa.
            </p>
            <div className="mt-6">
              <a
                href="#online-news-reports"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#E3B652] px-5 py-2.5 text-[14px] font-semibold text-[#0A1D37] shadow-sm transition-colors hover:bg-[#D5A73E]"
              >
                <span>Browse News Reports</span>
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Online News Reports Section */}
      <section
        id="online-news-reports"
        className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
      >
        {/* Header + Filter Controls */}
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span
              aria-hidden="true"
              className="mb-2 block h-[4px] w-14 rounded-full bg-[#D48817]"
            />
            <h2 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.015em] text-[#0B2347]">
              Online News Reports
            </h2>
            <p className="mt-1 text-[14px] leading-[1.45] text-[#475569]">
              Read reports from national and regional publishers.
              <br className="hidden sm:inline" /> Headlines are shown in English.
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
              <label htmlFor="online-news-language" className="sr-only">
                Filter by language
              </label>
              <select
                id="online-news-language"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full sm:w-auto appearance-none rounded-full border border-[#CBD5E1] bg-white py-2 pl-4 pr-9 text-[13.5px] font-medium text-[#1E293B] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-colors focus:border-[#0A2342] cursor-pointer"
              >
                <option value="All languages">All languages</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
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
              No matching online news reports found.
            </p>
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
                  <div className="relative aspect-[640/260] w-full overflow-hidden rounded-[12px] bg-[#F1F5F9]">
                    <Image
                      src={report.image}
                      alt={`${report.publisher} - ${report.headline}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col px-3.5 pt-3 pb-3.5">
                    <div className="mb-1.5 flex items-center gap-x-1.5 whitespace-nowrap text-[11px] leading-snug">
                      <span className="font-bold text-[#0B2347]">{report.publisher}</span>
                      <span aria-hidden="true" className="font-bold text-[#0B2347]">
                        |
                      </span>
                      <span className="font-medium text-[#8B5A2B]">{report.date}</span>
                    </div>

                    <h3 className="mb-2 text-[15.5px] font-semibold leading-[1.32] text-[#0B2347]">
                      {report.headline}
                    </h3>

                    <div className="mt-auto">
                      <button
                        type="button"
                        onClick={() => setActiveReport(report)}
                        className="mb-2 inline-flex items-center gap-2 text-[13.5px] font-bold text-[#0B2347] transition-colors hover:text-[#1E3A8A] cursor-pointer"
                      >
                        <span>Read Report</span>
                        <FiArrowRight className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                      </button>

                      <div className="flex w-full items-center justify-between pt-0.5 text-[12.5px] font-semibold text-[#0B2347]">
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
                          onClick={() => handleCopyLink(report.id)}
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

      {/* Report Preview Modal */}
      {activeReport && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="online-news-modal-title"
          onClick={() => setActiveReport(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-[12px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[640/260] w-full bg-[#F1F5F9]">
              <Image
                src={activeReport.image}
                alt={activeReport.headline}
                fill
                sizes="(max-width: 640px) 100vw, 512px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                aria-label="Close report summary"
                className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-[#0F172A] shadow hover:bg-white cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-bold text-[#0B2347]">{activeReport.publisher}</span>
                <span className="font-bold text-[#0B2347]">|</span>
                <span className="font-medium text-[#8B5A2B]">{activeReport.date}</span>
              </div>
              <h3
                id="online-news-modal-title"
                className="mt-2 text-[20px] font-bold leading-snug text-[#0B2347]"
              >
                {activeReport.headline}
              </h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[#475569]">
                {activeReport.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
