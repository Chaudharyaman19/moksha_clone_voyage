"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Headphones,
  MessageSquare,
  Minus,
  Plus,
  Send,
  Share2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import {
  BUSINESS_MEDIA_ITEMS,
  DIGITAL_NEWS_ITEMS,
  FEATURED_MAIN_VIDEO,
  FEATURED_SIDE_REPORTS,
  GLANCE_STATS,
  MEDIA_FAQS,
  MEDIA_IMAGES,
  NEWSPAPER_ITEMS,
  PODCAST_EPISODE,
  RADIO_FEATURE,
  SOCIAL_POSTS,
  TV_VIDEO_ITEMS,
  type CoverageCardItem,
  type FeaturedReportItem,
} from "./mediaData";

type PreviewModalData = {
  title: string;
  outlet: string;
  category: string;
  summary: string;
  image: string;
  language?: string;
  date?: string;
  actionType: "video" | "article";
};

type ArchiveModalData = {
  title: string;
  badge: string;
  items: CoverageCardItem[];
};

const HERO_PILLS = ["Press", "Television", "Radio", "Social Media"];

export default function MediaPage() {
  const [socialKind, setSocialKind] = useState<"all" | "video" | "post">("all");
  const [socialPlatform, setSocialPlatform] = useState<string>("all");
  const [openFaqId, setOpenFaqId] = useState<string>(MEDIA_FAQS[0]?.id ?? "");
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [previewItem, setPreviewItem] = useState<PreviewModalData | null>(null);
  const [archiveModal, setArchiveModal] = useState<ArchiveModalData | null>(null);
  const [podcastOpen, setPodcastOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    publication: "",
    email: "",
    topic: "",
    deadline: "",
    message: "",
  });

  const filteredSocial = useMemo(() => {
    return SOCIAL_POSTS.filter((item) => {
      if (socialKind !== "all" && item.kind !== socialKind) return false;
      if (socialPlatform !== "all" && item.platform !== socialPlatform) return false;
      return true;
    });
  }, [socialKind, socialPlatform]);

  const visibleVideos = showAllVideos ? TV_VIDEO_ITEMS : TV_VIDEO_ITEMS.slice(0, 4);

  const openReportPreview = (item: CoverageCardItem | FeaturedReportItem) => {
    setPreviewItem({
      title: item.title,
      outlet: item.outlet,
      category: "category" in item ? item.category : item.actionType === "video" ? "TV & Video" : "Press Coverage",
      summary: "sourceNote" in item ? item.sourceNote : item.summary,
      image: item.image,
      language: item.language,
      date: item.date,
      actionType: item.actionType,
    });
  };

  const handleShare = async (id: string, title: string) => {
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/media#${id}` : "/media";
    try {
      if (navigator.share) {
        await navigator.share({ title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      /* user cancelled share or clipboard blocked */
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEnquirySubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setEnquirySubmitted(true);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-[#08244D]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ═══════════════════════════════════════════════════════
         * 1. HERO — PRESS & MEDIA (Exact PDF Navy + Gold + Full End-to-End Match)
         * ═══════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden bg-[#04233B] text-white">
          <div className="relative aspect-[1680/1226] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[61%] xl:w-[62%]">
            <Image
              src={MEDIA_IMAGES.heroInterview}
              alt="Journalist interviewing Moksha leadership"
              fill
              priority
              quality={95}
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover object-[50%_22%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #04233B 0%, rgba(4,35,59,0.88) 7%, rgba(4,35,59,0.28) 17%, rgba(4,35,59,0) 28%)",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#04233B] to-transparent lg:hidden" />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-7 pt-5 sm:px-8 lg:min-h-[470px] lg:items-center lg:py-10 xl:min-h-[530px]">
            <div className="w-full max-w-[470px]">
              <p className="flex items-center gap-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E6BE6C] sm:text-[11px]">
                <span>PRESS &amp; MEDIA</span>
                <span aria-hidden className="h-[1.5px] w-14 bg-[#C69C46]" />
              </p>

              <h1 className="mt-2 text-[32px] font-extrabold leading-[1.06] tracking-tight text-white sm:text-[38px] lg:text-[42px]">
                Moksha
                <br />
                in the Media
              </h1>

              <p className="mt-2 text-[14.5px] font-medium text-[#E5C178] sm:text-[16px]">
                मीडिया में मोक्ष सेवा और मोक्ष वॉयेज
              </p>

              <p className="mt-2 max-w-[390px] text-[12.5px] leading-[1.5] text-[#D7E2EE] sm:text-[13px]">
                Read, watch and listen to coverage of Moksha Voyage and Moksha Sewa, and the people who help families
                through loss.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection("featured-coverage")}
                  className="inline-flex min-h-[36px] items-center justify-center gap-2 rounded-[6px] bg-[#E8BF6C] px-4 py-1.5 text-[12.5px] font-bold text-[#04233B] shadow-sm transition hover:brightness-105"
                >
                  Explore Coverage <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("media-enquiries")}
                  className="inline-flex min-h-[36px] items-center justify-center rounded-[6px] border border-white/60 bg-transparent px-4 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-white/10"
                >
                  Contact Media Team
                </button>
              </div>

              <ul className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-[#C8D7E6]">
                {HERO_PILLS.map((pill, idx) => (
                  <li key={pill} className="inline-flex items-center gap-2">
                    {idx > 0 && <span aria-hidden>•</span>}
                    <span>{pill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 2. COVERAGE AT A GLANCE BAR (#F5F0EB Cream Band)
         * ═══════════════════════════════════════════════════════ */}
        <section className="border-y border-[#E6DFD6] bg-[#F5F0EB]">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-4 px-5 py-4 sm:px-8 lg:grid-cols-[0.78fr_2.22fr] lg:gap-4">
            <div className="min-w-0">
              <h2 className="text-[22px] font-extrabold leading-[1.12] text-[#08244D] sm:text-[25px]">
                Coverage at
                <br />a Glance
              </h2>
              <p className="mt-1.5 text-[11.5px] font-medium text-[#475C77]">Archive through 2 December 2026</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {GLANCE_STATS.map((stat) => (
                <div
                  key={stat.id}
                  className="flex flex-col justify-between rounded-[10px] border border-[#E2D9CC] bg-white p-3 shadow-[0_4px_12px_rgba(8,36,77,0.04)]"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="text-[26px] font-extrabold leading-none text-[#08244D] sm:text-[28px]">
                        {stat.count}
                      </p>
                      <p className="mt-1 text-[12.5px] font-bold text-[#08244D]">{stat.label}</p>
                    </div>
                    <div className="relative h-[50px] w-[86px] shrink-0 overflow-hidden rounded-[5px] border border-[#E4EBF3]">
                      <Image
                        src={stat.image}
                        alt={stat.imageAlt}
                        fill
                        quality={95}
                        sizes="90px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-snug text-[#4B5F7A]">{stat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 3. FEATURED COVERAGE + TV & VIDEO (White Surface)
         * ═══════════════════════════════════════════════════════ */}
        <section id="featured-coverage" className="scroll-mt-28 bg-white py-6 sm:py-7">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span aria-hidden className="block h-[2px] w-10 bg-[#D19E3E]" />
                <h2 className="mt-1.5 text-[20px] font-extrabold text-[#08244D] sm:text-[22px]">Featured Coverage</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setArchiveModal({
                    title: "All Featured & Broadcast Coverage",
                    badge: "63 total source links",
                    items: [...TV_VIDEO_ITEMS, ...DIGITAL_NEWS_ITEMS, ...NEWSPAPER_ITEMS, ...BUSINESS_MEDIA_ITEMS],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#B9C6D8] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
              >
                View All Media Coverage <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Asymmetric Featured Grid */}
            <div className="mt-3.5 grid gap-3.5 lg:grid-cols-[1.06fr_1fr]">
              {/* Left large TV video card */}
              <article className="flex min-w-0 flex-col overflow-hidden rounded-[10px] border border-[#DCE4EF] bg-[#08244D] shadow-[0_6px_18px_rgba(8,36,77,0.1)]">
                <button
                  type="button"
                  onClick={() => openReportPreview(FEATURED_MAIN_VIDEO)}
                  aria-label={`Watch ${FEATURED_MAIN_VIDEO.title}`}
                  className="group relative aspect-[16/9] w-full flex-1 cursor-pointer overflow-hidden lg:min-h-[168px]"
                >
                  <Image
                    src={FEATURED_MAIN_VIDEO.image}
                    alt={FEATURED_MAIN_VIDEO.imageAlt}
                    fill
                    quality={95}
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span aria-hidden className="absolute inset-0 transition group-hover:bg-white/10" />
                </button>
                <div className="bg-[#08244D] px-4 py-3 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#E6BE6C]">
                    {FEATURED_MAIN_VIDEO.outlet}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#B8C7DB]">
                    {FEATURED_MAIN_VIDEO.category}
                  </p>
                  <h3 className="mt-0.5 text-[16.5px] font-extrabold leading-snug text-white sm:text-[18px]">
                    {FEATURED_MAIN_VIDEO.title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-[#D7E2EE]">{FEATURED_MAIN_VIDEO.summary}</p>
                  <button
                    type="button"
                    onClick={() => openReportPreview(FEATURED_MAIN_VIDEO)}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#E6BE6C] hover:underline"
                  >
                    {FEATURED_MAIN_VIDEO.ctaLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </article>

              {/* Right 2 stacked horizontal cards */}
              <div className="flex flex-col gap-3">
                {FEATURED_SIDE_REPORTS.map((report) => (
                  <article
                    key={report.id}
                    className="grid flex-1 overflow-hidden rounded-[10px] border border-[#DCE4EF] bg-white shadow-[0_4px_14px_rgba(8,36,77,0.05)] sm:grid-cols-[0.95fr_1.05fr]"
                  >
                    <div className="relative min-h-[118px] w-full overflow-hidden">
                      <Image
                        src={report.image}
                        alt={report.imageAlt}
                        fill
                        quality={95}
                        sizes="(min-width: 1024px) 22vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-3.5 sm:px-4">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-[0.05em] text-[#08244D]">
                        {report.outlet}
                      </p>
                      <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5D708A]">
                        {report.category}
                      </p>
                      <h3 className="mt-1 text-[14.5px] font-extrabold leading-snug text-[#08244D] sm:text-[15.5px]">
                        {report.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => openReportPreview(report)}
                        className="mt-2 inline-flex w-fit items-center gap-1.5 text-[11.5px] font-bold text-[#C7851B] hover:underline"
                      >
                        {report.ctaLabel} <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* TV & Video Subsection */}
            <div id="tv-video" className="mt-6 scroll-mt-28">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[18px] font-extrabold text-[#08244D] sm:text-[20px]">TV &amp; Video</h2>
                  <span className="rounded-full bg-[#F5EFE4] px-2.5 py-0.5 text-[10.5px] font-bold text-[#6E521C]">
                    8 video links
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllVideos((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#B9C6D8] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                >
                  {showAllVideos ? "Show Top 4 Videos" : "View All Video Links"} <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-3 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleVideos.map((item) => (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col justify-between rounded-[10px] border border-[#DCE4EF] bg-white p-2 shadow-[0_4px_12px_rgba(8,36,77,0.04)]"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => openReportPreview(item)}
                        aria-label={`Play ${item.outlet}: ${item.title}`}
                        className="group relative block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-[6px]"
                      >
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          quality={95}
                          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span aria-hidden className="absolute inset-0 transition group-hover:bg-white/10" />
                      </button>
                      <h3 className="mt-2 px-1 text-[13px] font-extrabold leading-snug text-[#08244D]">{item.outlet}</h3>
                      <p className="mt-0.5 px-1 text-[11.5px] leading-snug text-[#4B5F7A]">{item.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReportPreview(item)}
                      className="mt-2 inline-flex w-fit items-center gap-1 px-1 pb-0.5 text-[11.5px] font-bold text-[#08244D] hover:text-[#C7851B]"
                    >
                      {item.ctaLabel} <ArrowRight className="h-3 w-3" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 4. DIGITAL NEWS (Exact PDF Deep Navy #06193D)
         * ═══════════════════════════════════════════════════════ */}
        <section id="digital-news" className="scroll-mt-28 bg-[#06193D] py-6 text-white sm:py-7">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#E6BE6C]">
                  <span aria-hidden className="h-[2px] w-6 bg-[#D19E3E]" />
                  <span>PRESS COVERAGE</span>
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2.5">
                  <h2 className="text-[20px] font-extrabold text-white sm:text-[23px]">Digital News</h2>
                  <span className="rounded-full border border-[#425B84] bg-[#0D2552] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#D7E2EE]">
                    31 digital news links
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-[#C8D7E6]">Online reports on Moksha Voyage and Moksha Sewa.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setArchiveModal({
                    title: "Digital News Coverage Archive",
                    badge: "31 digital news links",
                    items: DIGITAL_NEWS_ITEMS,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#C69C46] bg-transparent px-3.5 py-1 text-[11.5px] font-semibold text-[#E6BE6C] transition hover:bg-white/10"
              >
                View All Digital News <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {DIGITAL_NEWS_ITEMS.slice(0, 4).map((item) => (
                <article
                  key={item.id}
                  className="flex min-w-0 flex-col justify-between rounded-[10px] bg-white p-2 text-[#08244D] shadow-[0_8px_18px_rgba(0,0,0,0.2)]"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        quality={95}
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <h3 className="mt-2 px-1 text-[13px] font-extrabold text-[#08244D]">{item.outlet}</h3>
                    <p className="mt-0.5 px-1 text-[11.5px] leading-snug text-[#4B5F7A]">{item.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openReportPreview(item)}
                    className="mt-2 inline-flex w-fit items-center gap-1 px-1 pb-0.5 text-[11.5px] font-bold text-[#C7851B] hover:underline"
                  >
                    {item.ctaLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                </article>
              ))}
            </div>

            <p className="mt-2.5 text-[10.5px] italic text-[#A5B8CF]">Thumbnails are illustrative.</p>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 5. NEWSPAPERS & BUSINESS MEDIA (White Section + Soft Blue Pills)
         * ═══════════════════════════════════════════════════════ */}
        <section id="print-business" className="scroll-mt-28 bg-white py-6 sm:py-7">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <span aria-hidden className="block h-[2px] w-10 bg-[#D19E3E]" />
            <h2 className="mt-1.5 text-[20px] font-extrabold text-[#08244D] sm:text-[23px]">
              Newspapers &amp; Business Media
            </h2>

            {/* Newspapers */}
            <div className="mt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-[17px] font-extrabold text-[#08244D] sm:text-[18.5px]">Newspapers</h3>
                  <span className="rounded-full bg-[#DCE8F8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#08244D]">
                    10 newspaper links
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setArchiveModal({
                      title: "Newspaper Reports Archive",
                      badge: "10 newspaper links",
                      items: NEWSPAPER_ITEMS,
                    })
                  }
                  className="inline-flex items-center rounded-[6px] border border-[#B9C6D8] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                >
                  View All Newspaper Reports
                </button>
              </div>

              <div className="mt-3 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {NEWSPAPER_ITEMS.slice(0, 4).map((item) => (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col justify-between rounded-[10px] border border-[#DCE4EF] bg-white p-2 shadow-[0_4px_12px_rgba(8,36,77,0.04)]"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          quality={95}
                          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                      <h4 className="mt-2 px-1 text-[13px] font-extrabold text-[#08244D]">{item.outlet}</h4>
                      <p className="mt-0.5 px-1 text-[11.5px] leading-snug text-[#4B5F7A]">{item.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReportPreview(item)}
                      className="mt-2 w-fit px-1 pb-0.5 text-[11.5px] font-bold text-[#08244D] underline underline-offset-4 hover:text-[#C7851B]"
                    >
                      {item.ctaLabel}
                    </button>
                  </article>
                ))}
              </div>
            </div>

            {/* Business Media */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-[17px] font-extrabold text-[#08244D] sm:text-[18.5px]">Business Media</h3>
                  <span className="rounded-full bg-[#DCE8F8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#08244D]">
                    6 business media links
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setArchiveModal({
                      title: "Business Media Archive",
                      badge: "6 business media links",
                      items: BUSINESS_MEDIA_ITEMS,
                    })
                  }
                  className="inline-flex items-center rounded-[6px] border border-[#B9C6D8] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                >
                  View All Business Media
                </button>
              </div>

              <div className="mt-3 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {BUSINESS_MEDIA_ITEMS.map((item) => (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col justify-between rounded-[10px] border border-[#DCE4EF] bg-white p-2 shadow-[0_4px_12px_rgba(8,36,77,0.04)]"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          quality={95}
                          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                      <h4 className="mt-2 px-1 text-[13px] font-extrabold text-[#08244D]">{item.outlet}</h4>
                      <p className="mt-0.5 px-1 text-[11.5px] leading-snug text-[#4B5F7A]">{item.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReportPreview(item)}
                      className="mt-2 w-fit px-1 pb-0.5 text-[11.5px] font-bold text-[#08244D] underline underline-offset-4 hover:text-[#C7851B]"
                    >
                      {item.ctaLabel}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 6. RADIO COVERAGE (Exact PDF Deep Navy #04172D)
         * ═══════════════════════════════════════════════════════ */}
        <section id="radio-coverage" className="scroll-mt-28 bg-[#04172D] py-6 text-white sm:py-7">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-extrabold text-white sm:text-[23px]">Radio Coverage</h2>
                <p className="mt-0.5 text-[11.5px] text-[#C8D7E6]">
                  Radio interviews and on-air features about Moksha Voyage.
                </p>
              </div>
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#AFC3D8]">
                <span aria-hidden className="inline-flex items-end gap-[2px]">
                  <span className="h-1.5 w-[2px] bg-[#E6BE6C]" />
                  <span className="h-3 w-[2px] bg-[#E6BE6C]" />
                  <span className="h-2 w-[2px] bg-[#E6BE6C]" />
                  <span className="h-3.5 w-[2px] bg-[#E6BE6C]" />
                  <span className="h-2 w-[2px] bg-[#E6BE6C]" />
                </span>
                <span>MEDIA ARCHIVE</span>
              </p>
            </div>

            <div className="mt-3.5 grid items-stretch gap-4 overflow-hidden rounded-[12px] border border-[#1E3B5C] bg-[#08213D]/70 p-3 shadow-[0_12px_28px_rgba(0,0,0,0.28)] lg:grid-cols-[0.82fr_1.18fr] lg:gap-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] lg:aspect-auto lg:min-h-[210px]">
                <Image
                  src={RADIO_FEATURE.image}
                  alt={RADIO_FEATURE.imageAlt}
                  fill
                  quality={95}
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-center py-0.5 pr-1">
                <span className="w-fit rounded-[4px] border border-[#2D4D73] bg-[#0D2A4D] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#D7E2EE]">
                  {RADIO_FEATURE.statusLabel}
                </span>

                <h3 className="mt-2 text-[19px] font-extrabold text-white sm:text-[22px]">{RADIO_FEATURE.title}</h3>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#C8D7E6]">{RADIO_FEATURE.description}</p>

                <dl className="mt-3 grid grid-cols-1 gap-x-5 gap-y-2 border-y border-white/15 py-2.5 sm:grid-cols-2">
                  {RADIO_FEATURE.metadata.map((entry) => (
                    <div key={entry.label}>
                      <dt className="text-[10px] font-medium text-[#9CB0C9]">{entry.label}</dt>
                      <dd className="text-[12px] font-bold text-white">{entry.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-2.5 flex items-center gap-2 text-[11.5px] font-medium text-[#C8D7E6]">
                  <span className="grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-white/10">
                    <Headphones className="h-3 w-3 text-[#E6BE6C]" />
                  </span>
                  <span>{RADIO_FEATURE.note}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 7. PODCASTS & AUDIO BRIEFS (#F5F0EB Cream Band)
         * ═══════════════════════════════════════════════════════ */}
        <section id="podcasts" className="scroll-mt-28 border-b border-[#E6DFD6] bg-[#F5F0EB] py-6">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#08244D] sm:text-[23px]">Podcasts &amp; Audio Briefs</h2>
                <p className="mt-0.5 text-[11.5px] text-[#4B5F7A]">
                  Listen to conversations and news briefs featuring Moksha Voyage.
                </p>
              </div>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#08244D]">
                <Headphones className="h-3.5 w-3.5 text-[#08244D]" />
                <span>1 EPISODE</span>
              </p>
            </div>

            <article className="mt-3.5 grid overflow-hidden rounded-[12px] border border-[#E2D9CC] bg-white p-2 shadow-[0_6px_18px_rgba(8,36,77,0.05)] sm:grid-cols-[260px_1fr] lg:grid-cols-[290px_1fr]">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] sm:aspect-auto sm:min-h-[155px]">
                <Image
                  src={PODCAST_EPISODE.image}
                  alt={PODCAST_EPISODE.imageAlt}
                  fill
                  quality={95}
                  sizes="(min-width: 1024px) 290px, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-3.5 sm:px-5 sm:py-3.5">
                <div>
                  <p className="text-[11px] font-semibold text-[#5D708A]">{PODCAST_EPISODE.showName}</p>
                  <h3 className="mt-0.5 text-[17px] font-extrabold leading-snug text-[#08244D] sm:text-[19px]">
                    {PODCAST_EPISODE.title}
                  </h3>
                  <p className="mt-1 max-w-[600px] text-[12px] leading-relaxed text-[#4B5F7A]">
                    {PODCAST_EPISODE.description}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-[#EDF1F6] pt-2.5">
                  <p className="text-[11.5px] font-medium text-[#4B5F7A]">
                    {PODCAST_EPISODE.date} · {PODCAST_EPISODE.hosts} · {PODCAST_EPISODE.languages}
                  </p>
                  <div className="flex flex-col items-end">
                    <button
                      type="button"
                      onClick={() => setPodcastOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#08244D] px-3.5 py-1.5 text-[12px] font-bold text-white shadow-sm transition hover:bg-[#0C3168]"
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      Listen from {PODCAST_EPISODE.startTimestamp}
                    </button>
                    <span className="mt-0.5 text-[10px] italic text-[#5D708A]">{PODCAST_EPISODE.segmentNote}</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 8. SOCIAL MEDIA & REELS (White Surface with Navy Active Tabs)
         * ═══════════════════════════════════════════════════════ */}
        <section id="social-media" className="scroll-mt-28 bg-white py-6 sm:py-7">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <h2 className="text-[20px] font-extrabold text-[#08244D] sm:text-[23px]">Social Media &amp; Reels</h2>
            <p className="mt-0.5 text-[11.5px] text-[#4B5F7A]">
              Short videos and social posts featuring Moksha Voyage and Moksha Sewa.
            </p>

            {/* Filter pills + platform dropdown */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all", label: "All" },
                  { id: "video", label: "Videos & Reels" },
                  { id: "post", label: "Posts" },
                ].map((tab) => {
                  const active = socialKind === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSocialKind(tab.id as "all" | "video" | "post")}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-bold transition ${
                        active
                          ? "bg-[#08244D] text-white"
                          : "border border-[#D7E0EC] bg-white text-[#4B5F7A] hover:border-[#08244D]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <select
                  aria-label="Filter by social platform"
                  value={socialPlatform}
                  onChange={(event) => setSocialPlatform(event.target.value)}
                  className="h-7 cursor-pointer appearance-none rounded-[6px] border border-[#D7E0EC] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#08244D] outline-none focus:border-[#08244D]"
                >
                  <option value="all">All Platforms</option>
                  <option value="Reddit">Reddit</option>
                  <option value="Website Reel">Website Reel</option>
                  <option value="YouTube">YouTube</option>
                  <option value="X">X</option>
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#08244D]"
                />
              </div>
            </div>

            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredSocial.map((post) => (
                <article
                  key={post.id}
                  id={post.id}
                  className="flex min-w-0 flex-col justify-between rounded-[10px] border border-[#DCE4EF] bg-white p-2 shadow-[0_4px_12px_rgba(8,36,77,0.04)]"
                >
                  <div>
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
                      <Image
                        src={post.image}
                        alt={post.imageAlt}
                        fill
                        quality={95}
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 100vw"
                        className="object-cover"
                      />
                      {post.kind === "video" && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              title: post.title,
                              outlet: post.author,
                              category: `${post.platform} · ${post.badge}`,
                              summary: `Watch ${post.author}'s ${post.platform} feature originally shared on ${post.date}.`,
                              image: post.image,
                              date: post.date,
                              actionType: "video",
                            })
                          }
                          aria-label={`Play ${post.title}`}
                          className="absolute inset-0 cursor-pointer transition hover:bg-white/10"
                        />
                      )}
                    </div>

                    <h3 className="mt-2 px-0.5 text-[12.5px] font-extrabold leading-snug text-[#08244D]">{post.title}</h3>
                    <div className="mt-1 space-y-0.5 px-0.5 text-[10.5px] text-[#5D708A]">
                      <p className="flex items-center gap-1.5 truncate">
                        <UserRound className="h-3 w-3 shrink-0 text-[#5D708A]" />
                        <span className="truncate">{post.author}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <Globe className="h-3 w-3 shrink-0 text-[#5D708A]" />
                        <span className="truncate">
                          {post.platform} · {post.date}
                        </span>
                      </p>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-y border-[#EDF1F6] px-0.5 py-1 text-[10px] text-[#5D708A]">
                      {post.metrics.map((metric, index) => (
                        <span key={metric} className="inline-flex items-center gap-1.5">
                          {index > 0 && <span aria-hidden>·</span>}
                          <span>{metric}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 px-0.5 pb-0.5">
                    <button
                      type="button"
                      onClick={() => handleShare(post.id, post.title)}
                      className="inline-flex items-center gap-1 rounded-[5px] border border-[#D7E0EC] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                    >
                      {copiedId === post.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" /> Copied
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3 w-3" /> Share
                        </>
                      )}
                    </button>
                    <Link
                      href={post.externalHref}
                      className="inline-flex items-center gap-1 rounded-[5px] bg-[#08244D] px-2.5 py-1 text-[10.5px] font-bold text-white transition hover:bg-[#0C3168]"
                    >
                      {post.ctaLabel} <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-3 text-center text-[10.5px] text-[#5D708A]">
              Illustrative thumbnails · Engagement figures are snapshots · — Not shown by source.
            </p>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 9. PRESS & MEDIA ENQUIRIES (Exact PDF Deep Navy #05253A)
         * ═══════════════════════════════════════════════════════ */}
        <section id="media-enquiries" className="relative scroll-mt-28 overflow-hidden bg-[#05253A] text-white">
          <div className="relative h-[210px] w-full sm:h-[245px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[50%]">
            <Image
              src={MEDIA_IMAGES.mediaDeskWoman}
              alt="Moksha media coordinator smiling at her desk"
              fill
              quality={95}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_20%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #05253A 0%, rgba(5,37,58,0.85) 8%, rgba(5,37,58,0.22) 22%, rgba(5,37,58,0) 38%)",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#05253A] to-transparent lg:hidden" />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 py-6 sm:px-8 lg:min-h-[260px] lg:items-center lg:py-7">
            <div className="w-full max-w-[560px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E6BE6C]">MEDIA DESK</p>
              <h2 className="mt-1 text-[24px] font-extrabold leading-tight text-white sm:text-[28px]">
                Press &amp; Media Enquiries
              </h2>
              <p className="mt-1.5 max-w-[460px] text-[12px] leading-relaxed text-[#D7E2EE]">
                Contact the Moksha Voyage media team for interviews, official statements or press materials about
                Moksha Voyage and Moksha Sewa.
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-semibold text-[#E8F0F8]">
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-[#C8D7E6]" /> Interview Requests
                </span>
                <span aria-hidden className="hidden h-3 w-px bg-white/25 sm:inline-block" />
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#C8D7E6]" /> Press Materials
                </span>
                <span aria-hidden className="hidden h-3 w-px bg-white/25 sm:inline-block" />
                <span className="inline-flex items-center gap-1.5">
                  <Upload className="h-3.5 w-3.5 text-[#C8D7E6]" /> Coverage Submissions
                </span>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEnquirySubmitted(false);
                    setEnquiryOpen(true);
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-2 rounded-[6px] bg-[#E8BF6C] px-4 py-1.5 text-[12.5px] font-bold text-[#05253A] shadow-sm transition hover:brightness-105"
                >
                  Send a Press Enquiry <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <p className="mt-1.5 text-[10.5px] text-[#B8C7DB]">Share your publication, topic and deadline.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 10. MEDIA COVERAGE FAQS (White Section + Exact Navy Theme)
         * ═══════════════════════════════════════════════════════ */}
        <section id="media-faqs" className="scroll-mt-28 bg-white py-7 sm:py-8">
          <div className="mx-auto grid w-full max-w-7xl items-start gap-6 px-5 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-8">
            <div>
              <span aria-hidden className="block h-[2px] w-10 bg-[#D19E3E]" />
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5D708A]">QUICK ANSWERS</p>
              <h2 className="mt-1 text-[24px] font-extrabold leading-[1.12] text-[#08244D] sm:text-[28px]">
                Media Coverage
                <br />
                FAQs
              </h2>
              <p className="mt-1.5 text-[12px] text-[#4B5F7A]">
                Find original sources and get help with archive listings.
              </p>

              <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-[10px] border border-[#DCE4EF] shadow-[0_6px_16px_rgba(8,36,77,0.06)]">
                <Image
                  src={MEDIA_IMAGES.faqTablet}
                  alt="Newspapers, tablet and reading glasses on press desk"
                  fill
                  quality={95}
                  sizes="(min-width: 1024px) 34vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E4EBF3] overflow-hidden rounded-[10px] border border-[#DCE4EF] bg-white shadow-[0_4px_14px_rgba(8,36,77,0.04)]">
              {MEDIA_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-[#F7FAFE]"
                    >
                      <span className="text-[13px] font-bold text-[#08244D] sm:text-[13.5px]">{faq.question}</span>
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5 shrink-0 text-[#08244D]" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0 text-[#4B5F7A]" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-[12px] leading-relaxed text-[#4B5F7A]">{faq.answer}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ── Article / Video Report Preview Modal ── */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-[12px] border border-[#DCE4EF] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#08244D] px-5 py-3 text-white">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#E6BE6C]">{previewItem.outlet}</p>
                <p className="truncate text-[11.5px] text-[#C8D7E6]">{previewItem.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close report preview"
                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 sm:p-5">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-[#DCE4EF]">
                <Image src={previewItem.image} alt={previewItem.title} fill quality={95} sizes="520px" className="object-cover" />
              </div>
              <h3 className="mt-3 text-[18px] font-extrabold text-[#08244D]">{previewItem.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4B5F7A]">{previewItem.summary}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EBF3] pt-3">
                <span className="text-[11.5px] font-semibold text-[#5D708A]">
                  {[previewItem.language, previewItem.date].filter(Boolean).join(" · ")}
                </span>
                <Link
                  href={previewItem.actionType === "video" ? "/mokshavediogallery" : "/contact"}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#08244D] px-3.5 py-1.5 text-[12px] font-bold text-white"
                >
                  {previewItem.actionType === "video" ? "Open Video Gallery" : "Request Full Source"}{" "}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Archive Modal ("View All ...") ── */}
      {archiveModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={archiveModal.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setArchiveModal(null);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[12px] border border-[#DCE4EF] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#08244D] px-5 py-3 text-white">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-[16px] font-extrabold">{archiveModal.title}</h3>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#E6BE6C]">
                  {archiveModal.badge}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setArchiveModal(null)}
                aria-label="Close archive list"
                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2 sm:p-5">
              {archiveModal.items.map((entry) => (
                <div
                  key={`${entry.id}-${entry.outlet}`}
                  className="flex flex-col justify-between rounded-[8px] border border-[#DCE4EF] bg-[#FAFBFD] p-3"
                >
                  <div>
                    <p className="text-[11px] font-extrabold text-[#C7851B]">{entry.outlet}</p>
                    <h4 className="mt-0.5 text-[13.5px] font-bold text-[#08244D]">{entry.title}</h4>
                    <p className="mt-1 text-[11.5px] text-[#4B5F7A]">{entry.summary}</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[#E4EBF3] pt-2 text-[11px]">
                    <span className="text-[#5D708A]">
                      {entry.language} · {entry.date}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setArchiveModal(null);
                        openReportPreview(entry);
                      }}
                      className="font-bold text-[#08244D] underline hover:text-[#C7851B]"
                    >
                      {entry.ctaLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Podcast Segment Modal (Listen from 6:19) ── */}
      {podcastOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={PODCAST_EPISODE.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setPodcastOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-[12px] border border-[#DCE4EF] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#08244D] px-5 py-3 text-white">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#E6BE6C]">
                  {PODCAST_EPISODE.showName}
                </p>
                <p className="text-[11.5px] text-[#C8D7E6]">Queued at {PODCAST_EPISODE.startTimestamp}</p>
              </div>
              <button
                type="button"
                onClick={() => setPodcastOpen(false)}
                aria-label="Close podcast player"
                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3.5">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[6px] border border-[#DCE4EF]">
                  <Image
                    src={PODCAST_EPISODE.image}
                    alt={PODCAST_EPISODE.imageAlt}
                    fill
                    quality={95}
                    sizes="84px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-[15px] font-extrabold text-[#08244D]">{PODCAST_EPISODE.title}</h3>
                  <p className="mt-0.5 text-[11.5px] text-[#5D708A]">
                    {PODCAST_EPISODE.date} · {PODCAST_EPISODE.hosts}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-[#4B5F7A]">{PODCAST_EPISODE.description}</p>
              <div className="mt-3.5 rounded-[8px] border border-[#E2D9CC] bg-[#F5F0EB] p-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#08244D]">
                  <span>Segment start: {PODCAST_EPISODE.startTimestamp}</span>
                  <span>{PODCAST_EPISODE.segmentNote}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#DCE4EF]">
                  <div className="h-full w-[68%] rounded-full bg-[#08244D]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Press Enquiry Modal ── */}
      {enquiryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Send a Press Enquiry"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setEnquiryOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-[12px] border border-[#DCE4EF] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#05253A] px-5 py-3 text-white">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#E6BE6C]">MEDIA DESK</p>
                <h3 className="text-[16px] font-extrabold">Send a Press Enquiry</h3>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close press enquiry dialog"
                className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {enquirySubmitted ? (
              <div className="p-6 text-center">
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#DCE8F8] text-[#08244D]">
                  <Check className="h-5 w-5" />
                </div>
                <h4 className="mt-3 text-[16px] font-extrabold text-[#08244D]">Press Enquiry Noted</h4>
                <p className="mt-1 text-[12.5px] text-[#4B5F7A]">
                  Thank you, {enquiryForm.name || "Journalist"}. Our media desk will respond shortly regarding{" "}
                  <span className="font-semibold">{enquiryForm.publication || "your request"}</span>.
                </p>
                <div className="mt-4 flex justify-center gap-2.5">
                  <Link
                    href="/contact"
                    className="rounded-[6px] border border-[#B9C6D8] px-3.5 py-1.5 text-[12px] font-semibold text-[#08244D]"
                  >
                    Visit Contact Page
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-[6px] bg-[#08244D] px-3.5 py-1.5 text-[12px] font-bold text-white"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-2.5 p-5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label className="block text-[12px] font-semibold text-[#08244D]">
                    Your name*
                    <input
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Full name"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                  <label className="block text-[12px] font-semibold text-[#08244D]">
                    Publication / outlet*
                    <input
                      required
                      value={enquiryForm.publication}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, publication: e.target.value }))}
                      placeholder="e.g., Times Now, Mint"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <label className="block text-[12px] font-semibold text-[#08244D]">
                    Email*
                    <input
                      type="email"
                      required
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@publication.com"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                  <label className="block text-[12px] font-semibold text-[#08244D]">
                    Deadline
                    <input
                      value={enquiryForm.deadline}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, deadline: e.target.value }))}
                      placeholder="e.g., Today, 6 PM IST"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                </div>
                <label className="block text-[12px] font-semibold text-[#08244D]">
                  Topic / request*
                  <textarea
                    required
                    rows={3}
                    value={enquiryForm.topic}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, topic: e.target.value }))}
                    placeholder="Share your publication, topic and deadline"
                    className="mt-1 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-[#08244D]"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="rounded-[6px] border border-[#D7E0EC] px-3.5 py-1.5 text-[12px] font-semibold text-[#4B5F7A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#08244D] px-3.5 py-1.5 text-[12px] font-bold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Submit Enquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
