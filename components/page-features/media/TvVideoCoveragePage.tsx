"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Image as ImageIcon, Play, Search } from "lucide-react";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";

type CoverageCategory = "Moksha Voyage" | "Related Reports" | "Official Content";

interface CoverageItem {
  id: string;
  badge: string;
  outlet: string;
  title: string;
  cta: string;
  category: CoverageCategory;
  kind: "video" | "gallery";
  image: string;
  href: string;
}

const COVERAGE_ITEMS: CoverageItem[] = [
  {
    id: "gnt-news-path",
    badge: "Hindi • 28 Nov 2026",
    outlet: "Good News Today",
    title: "Moksha Voyage on News Path",
    cta: "Watch Bulletin",
    category: "Moksha Voyage",
    kind: "video",
    image: "/images/media/tv-card-1-4k.jpg",
    href: "https://www.youtube.com/results?search_query=Good+News+Today+Moksha+Voyage",
  },
  {
    id: "times-now-navbharat",
    badge: "Hindi",
    outlet: "Times Now Navbharat",
    title: "Ground report on funeral pre-planning",
    cta: "Watch Report",
    category: "Moksha Voyage",
    kind: "video",
    image: "/images/media/tv-card-2-4k.jpg",
    href: "https://www.youtube.com/results?search_query=Times+Now+Navbharat+Moksha+Voyage",
  },
  {
    id: "kanak-news-1",
    badge: "Odia",
    outlet: "Kanak News Digital",
    title: "Odia report on advance planning",
    cta: "Watch Report",
    category: "Moksha Voyage",
    kind: "video",
    image: "/images/media/tv-card-3-4k.jpg",
    href: "https://www.youtube.com/results?search_query=Kanak+News+Digital+Moksha+Voyage",
  },
  {
    id: "kanak-news-2",
    badge: "Alternate upload",
    outlet: "Kanak News Digital",
    title: "Second upload on advance planning",
    cta: "Watch Report",
    category: "Moksha Voyage",
    kind: "video",
    image: "/images/media/tv-card-4-4k.jpg",
    href: "https://www.youtube.com/results?search_query=Kanak+News+Digital+advance+planning",
  },
  {
    id: "otv-news-english",
    badge: "English",
    outlet: "OTV News English",
    title: "Delhi start-up introduces funeral pre-planning",
    cta: "Watch Report",
    category: "Moksha Voyage",
    kind: "video",
    image: "/images/media/tv-card-5-4k.jpg",
    href: "https://www.youtube.com/results?search_query=OTV+News+English+funeral+pre-planning",
  },
  {
    id: "news18-odia",
    badge: "Related report • Odia",
    outlet: "News18 Odia",
    title: "Odia report on funeral pre-planning",
    cta: "Watch Report",
    category: "Related Reports",
    kind: "video",
    image: "/images/media/tv-card-6-4k.jpg",
    href: "https://www.youtube.com/results?search_query=News18+Odia+funeral+pre-planning",
  },
  {
    id: "news18-bangla",
    badge: "Related report • Bangla",
    outlet: "News18 Bangla",
    title: "Bangla report on funeral pre-planning",
    cta: "Watch Report",
    category: "Related Reports",
    kind: "video",
    image: "/images/media/tv-card-7-4k.jpg",
    href: "https://www.youtube.com/results?search_query=News18+Bangla+funeral+pre-planning",
  },
  {
    id: "vidzimaya-mirror",
    badge: "Mirror link",
    outlet: "Vidzimaya",
    title: "News18 Odia video mirror",
    cta: "Open Mirror",
    category: "Related Reports",
    kind: "video",
    image: "/images/media/tv-card-8-4k.jpg",
    href: "https://www.youtube.com/results?search_query=News18+Odia+funeral+pre-planning",
  },
  {
    id: "namo-gange-trust",
    badge: "Official video",
    outlet: "Namo Gange Trust",
    title: "A Final Goodbye with Dignity",
    cta: "Watch Video",
    category: "Official Content",
    kind: "video",
    image: "/images/media/tv-card-9-4k.jpg",
    href: "https://www.youtube.com/results?search_query=Namo+Gange+Trust+Final+Goodbye+with+Dignity",
  },
  {
    id: "moksha-sewa-transport",
    badge: "Official gallery",
    outlet: "Moksha Sewa",
    title: "Dignified Body Transport Service",
    cta: "Open Gallery",
    category: "Official Content",
    kind: "gallery",
    image: "/images/media/tv-card-10-4k.jpg",
    href: "/media",
  },
  {
    id: "moksha-sewa-notification",
    badge: "Official gallery",
    outlet: "Moksha Sewa",
    title: "Family Notification Services",
    cta: "Open Gallery",
    category: "Official Content",
    kind: "gallery",
    image: "/images/media/tv-card-11-4k.jpg",
    href: "/media",
  },
  {
    id: "moksha-sewa-decoration",
    badge: "Official gallery",
    outlet: "Moksha Sewa",
    title: "Traditional Funeral Decoration",
    cta: "Open Gallery",
    category: "Official Content",
    kind: "gallery",
    image: "/images/media/tv-card-12-4k.jpg",
    href: "/media",
  },
];

const FILTERS: Array<"All Coverage" | CoverageCategory> = [
  "All Coverage",
  "Moksha Voyage",
  "Related Reports",
  "Official Content",
];

export default function TvVideoCoveragePage() {
  const [activeFilter, setActiveFilter] = useState<"All Coverage" | CoverageCategory>("All Coverage");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COVERAGE_ITEMS.filter((item) => {
      const matchesFilter = activeFilter === "All Coverage" || item.category === activeFilter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.outlet.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const scrollToArchive = () => {
    document.getElementById("media-archive")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-white text-[#08244D]">
      <Topbar />
      <Navbar />

      <main className="pt-[108px]">
        {/* Hero Section */}
        <section className="relative isolate overflow-hidden bg-[#002955] text-white">
          <div className="relative mx-auto w-full lg:min-h-[420px] xl:min-h-[460px]">
            <div className="absolute inset-y-0 right-0 hidden w-full overflow-hidden md:block lg:w-[64%]">
              <img
                src="/images/media/tv-hero-camera-4k.jpg"
                alt="Broadcast camera in dark studio"
                className="h-full w-full object-cover object-right"
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, #002955 0%, rgba(0,41,85,0.92) 14%, rgba(0,41,85,0.55) 32%, rgba(0,41,85,0.12) 52%, rgba(0,41,85,0) 70%)",
                }}
              />
            </div>

            <div className="relative mx-auto flex h-full w-full max-w-7xl items-center px-4 py-14 sm:px-6 sm:py-16 lg:min-h-[420px] lg:px-8 lg:py-16 xl:min-h-[460px]">
              <div className="max-w-[520px]">
                <Link
                  href="/media"
                  className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#eab33d] transition hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Media
                </Link>
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#eab33d] sm:text-[13.5px]">
                  TV &amp; VIDEO COVERAGE
                </p>
                <h1 className="mt-2 text-[30px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[36px] lg:text-[41px]">
                  Moksha Voyage in the Media
                </h1>
                <p className="mt-2.5 text-[14.5px] leading-[1.45] text-white/90 sm:text-[15.5px]">
                  Watch television bulletins and online video reports on Moksha Voyage and funeral pre-planning.
                </p>

                <button
                  type="button"
                  onClick={scrollToArchive}
                  className="mt-5 inline-flex items-center gap-2 rounded-[8px] bg-[#E8BA54] px-5 py-2.5 text-[14px] font-bold text-[#08244D] shadow-sm transition hover:bg-[#f0c667]"
                >
                  Watch Video Coverage <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Media Archive Section */}
        <section id="media-archive" className="scroll-mt-24 bg-white py-8 sm:py-10">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-[2px] w-6 bg-[#C89A3D]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A87E2A]">
                    MEDIA ARCHIVE
                  </span>
                </div>
                <h2 className="mt-1.5 text-[24px] font-extrabold text-[#08244D] sm:text-[28px]">
                  TV &amp; Video Coverage
                </h2>
                <p className="mt-0.5 text-[13px] text-[#3F5370]">
                  Watch television bulletins and online reports, and explore official videos and galleries.
                </p>
              </div>

              <div className="relative w-full lg:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search videos and galleries"
                  className="w-full rounded-full border border-slate-300 bg-white py-1.5 pl-9 pr-3.5 text-[12.5px] text-[#08244D] placeholder:text-slate-400 focus:border-[#08244D] focus:outline-none"
                />
              </div>
            </div>

            {/* Filter Pills */}
            <div className="mt-3.5 flex flex-wrap gap-2">
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-full px-3.5 py-1 text-[12.5px] font-semibold transition ${
                      isActive
                        ? "bg-[#08244D] text-white"
                        : "border border-slate-300 bg-white text-[#08244D] hover:bg-slate-50"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            {/* 4-Column Grid */}
            {filteredItems.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-[13px] text-[#3F5370]">
                No matching videos or galleries found.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredItems.map((item) => {
                  const isExternal = item.href.startsWith("http");
                  const cardContent = (
                    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                      <div className="relative aspect-video w-full overflow-hidden bg-[#061D3E]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#061D3E]/20" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#061D3E]/70 text-white shadow-md backdrop-blur-[1px]">
                            {item.kind === "video" ? (
                              <Play className="ml-0.5 h-5 w-5 fill-white" />
                            ) : (
                              <ImageIcon className="h-5 w-5" />
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-3">
                        <span className="inline-flex w-fit rounded-md bg-[#F7ECD4] px-2 py-0.5 text-[10.5px] font-bold text-[#7D5A18]">
                          {item.badge}
                        </span>
                        <h3 className="mt-2 text-[14px] font-extrabold text-[#08244D]">{item.outlet}</h3>
                        <p className="mt-0.5 flex-1 text-[12.5px] leading-snug text-[#3F5370]">{item.title}</p>

                        <div className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold text-[#08244D]">
                          {item.cta} <ArrowRight className="h-3 w-3" />
                        </div>
                      </div>
                    </article>
                  );

                  return isExternal ? (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block h-full"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <Link key={item.id} href={item.href} className="group block h-full">
                      {cardContent}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

