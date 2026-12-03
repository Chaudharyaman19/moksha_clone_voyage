"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Eye,
  FileText,
  Forward,
  Headphones,
  Heart,
  MessageCircle,
  MessageSquare,
  Minus,
  Plus,
  Repeat2,
  Send,
  Upload,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { PlatformMark, PlayBadge } from "@/components/page-features/media-social/icons";
import { VideoModal } from "@/components/page-features/media-social/VideoModal";
import { useMediaFeed } from "@/lib/mediaFeed";
import { formatCount, formatDate, formatDuration, playsHere, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";
import { websiteSubmissionsApi } from "@/lib/websiteSubmissionsApi";
import { MEDIA_FAQS, MEDIA_IMAGES } from "./mediaData";

// /media. Every report, video, post and count below comes from Admin → Media Feed (only what an admin approved):
// read when the page is served, then again in the browser. A section with nothing approved yet stays hidden.

type ArchiveModalData = {
  title: string;
  badge: string;
  items: MediaItem[];
};

const HERO_PILLS = ["Press", "Television", "Radio", "Social Media"];

/** Cards shown in each section before its View All */
const PREVIEW_COUNT = 4;
const SOCIAL_PREVIEW_COUNT = 8;

const PLATFORM_NAMES: Record<MediaItem["platform"], string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  linkedin: "LinkedIn",
  reddit: "Reddit",
  podcast: "Podcast",
  news: "News",
  web: "Website",
};

const SECTION_LABELS: Record<MediaItem["section"], string> = {
  social: "Social Media",
  tv: "TV & Video",
  digital: "Digital News",
  newspaper: "Newspaper",
  business: "Business Media",
  radio: "Radio",
  podcast: "Podcast",
};

const isVideo = (item: MediaItem) => item.format === "short" || item.format === "video";

/** "1 video link" / "8 video links" */
const links = (n: number, what: string) => `${n} ${what} link${n === 1 ? "" : "s"}`;

/** The outlet, channel or account that published it */
const outletOf = (item: MediaItem) => item.sourceName || item.author || PLATFORM_NAMES[item.platform];

/** "3 Likes", "52 Replies"… (only the figures the admin wrote) */
function socialMetrics(item: MediaItem): string[] {
  const s = item.stats;
  if (!s) return [];
  const x = item.platform === "x";
  const rows: [number | undefined, string][] = [
    [s.likes, "Likes"],
    [s.comments, x ? "Replies" : "Comments"],
    [s.shares, x ? "Reposts" : "Shares"],
    [s.views, "Views"],
  ];
  return rows.filter(([n]) => typeof n === "number").map(([n, label]) => `${formatCount(n as number)} ${label}`);
}

function socialCta(item: MediaItem): string {
  if (item.platform === "podcast") return "Listen";
  if (item.format === "short") return "Watch Reel";
  if (item.format === "video") return item.platform === "youtube" ? "Watch on YouTube" : "Watch Video";
  return "View Post";
}

/** The button on a report card */
function reportCta(item: MediaItem): string {
  if (item.section === "podcast" || item.section === "radio") return "Listen";
  if (isVideo(item) || item.section === "tv") return "Watch Report";
  return "Read Report";
}

/** Picks the icon shown before a social engagement figure ("260 Likes", "52 Replies", "27 Reposts"). */
function metricIcon(metric: string): LucideIcon {
  if (/repost/i.test(metric)) return Repeat2;
  if (/comment|repl/i.test(metric)) return MessageCircle;
  if (/view/i.test(metric)) return Eye;
  return Heart;
}

function GoldBar({ className = "w-12" }: { className?: string }) {
  return <span aria-hidden className={`block h-[3px] rounded-full bg-[#D6A13C] ${className}`} />;
}

function OutlineButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#08244D]/55 bg-white px-4 py-1.5 text-[13px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
    >
      {children}
    </button>
  );
}

/**
 * Opens an item: a YouTube video plays on this page, anything else opens on its publisher's site. Rendered as a
 * button or a link around `children`.
 */
function OpenItem({
  item,
  onPlay,
  className,
  label,
  tabIndex,
  children,
}: {
  item: MediaItem;
  onPlay: (item: MediaItem) => void;
  className: string;
  label?: string;
  tabIndex?: number;
  children?: React.ReactNode;
}) {
  if (playsHere(item)) {
    return (
      <button type="button" onClick={() => onPlay(item)} aria-label={label} tabIndex={tabIndex} className={`cursor-pointer ${className}`}>
        {children}
      </button>
    );
  }
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={label} tabIndex={tabIndex} className={className}>
      {children}
    </a>
  );
}

/** The item's picture, or (when it has none) its platform's mark on navy */
function Thumb({ item, sizes, markClass = "size-12" }: { item: MediaItem; sizes: string; markClass?: string }) {
  return item.image ? (
    <Image src={item.image} alt={item.imageAlt || item.title} fill sizes={sizes} className="object-cover" />
  ) : (
    <span className="flex size-full items-center justify-center bg-[#0A2A5E] text-white/90">
      <PlatformMark platform={item.section === "social" || item.section === "podcast" ? item.platform : "news"} className={markClass} />
    </span>
  );
}

const CARD_SHELL = {
  tv: "border border-[#D5DEEA] bg-white shadow-[0_4px_12px_rgba(8,36,77,0.06)]",
  digital: "bg-[#F8F2E8] shadow-[0_10px_24px_rgba(0,0,0,0.25)]",
  print: "border border-[#CFDDEE] bg-[#EEF4FC] shadow-[0_4px_12px_rgba(8,36,77,0.05)]",
} as const;

/** One coverage card: the picture, the outlet, the headline and its button */
function CoverageCard({
  item,
  variant,
  aspect,
  onPlay,
}: {
  item: MediaItem;
  variant: keyof typeof CARD_SHELL;
  aspect: string;
  onPlay: (item: MediaItem) => void;
}) {
  const cta = reportCta(item);
  const meta = [item.language, formatDate(item.publishedAt)].filter(Boolean).join(" · ");
  return (
    <article className={`flex min-w-0 flex-col overflow-hidden rounded-[10px] text-[#08244D] ${CARD_SHELL[variant]}`}>
      <OpenItem item={item} onPlay={onPlay} label={`${cta}: ${outletOf(item)}, ${item.title}`} tabIndex={-1} className={`group relative block w-full overflow-hidden ${aspect}`}>
        <Thumb item={item} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" />
        {playsHere(item) && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <PlayBadge className="size-11 drop-shadow" />
          </span>
        )}
      </OpenItem>
      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-2.5">
        <h3 className="truncate text-[16px] font-extrabold leading-snug text-[#08244D]">{outletOf(item)}</h3>
        <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-[#3F5370]" title={item.title}>
          {item.title}
        </p>
        {meta && <p className="mt-1 text-[11.5px] text-[#5D708A]">{meta}</p>}
        <OpenItem
          item={item}
          onPlay={onPlay}
          className={`mt-auto inline-flex w-fit items-center gap-1.5 pt-2.5 text-[14px] font-bold text-[#08244D] hover:text-[#C7851B] ${
            variant === "print" ? "underline decoration-[1.5px] underline-offset-4" : ""
          }`}
        >
          {cta}
          {variant !== "print" && <ArrowRight className={`h-3.5 w-3.5 ${variant === "digital" ? "text-[#C7851B]" : ""}`} />}
        </OpenItem>
      </div>
    </article>
  );
}

export default function MediaPage({ initialFeed }: { initialFeed: MediaFeed }) {
  const feed = useMediaFeed(initialFeed);
  const { sections } = feed;
  const [playingPost, setPlayingPost] = useState<MediaItem | null>(null);
  const [socialKind, setSocialKind] = useState<"all" | "video" | "post">("all");
  const [socialPlatform, setSocialPlatform] = useState<string>("all");
  const [openFaqId, setOpenFaqId] = useState<string>(MEDIA_FAQS[0]?.id ?? "");
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [archiveModal, setArchiveModal] = useState<ArchiveModalData | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [enquirySending, setEnquirySending] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    publication: "",
    email: "",
    phone: "",
    topic: "",
    deadline: "",
    consent: false,
  });

  const socialPlatforms = useMemo(
    () => (Object.keys(PLATFORM_NAMES) as MediaItem["platform"][]).filter((p) => feed.social.some((item) => item.platform === p)),
    [feed.social],
  );

  const filteredSocial = useMemo(() => {
    return feed.social
      .filter((item) => {
        if (socialKind === "video" && !isVideo(item)) return false;
        if (socialKind === "post" && isVideo(item)) return false;
        if (socialPlatform !== "all" && item.platform !== socialPlatform) return false;
        return true;
      })
      .slice(0, SOCIAL_PREVIEW_COUNT);
  }, [feed.social, socialKind, socialPlatform]);

  /** Every report (all sections but Social Media): "View All Media Coverage" */
  const allCoverage = useMemo(
    () =>
      [...sections.tv, ...sections.digital, ...sections.newspaper, ...sections.business, ...sections.radio, ...sections.podcast].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      ),
    [sections],
  );

  /** The newest approved item's date: "Archive through …" */
  const archiveThrough = useMemo(() => {
    const newest = [...allCoverage, ...feed.social].reduce<string | undefined>(
      (max, item) => (!max || new Date(item.publishedAt) > new Date(max) ? item.publishedAt : max),
      undefined,
    );
    return newest ? formatDate(newest) : "";
  }, [allCoverage, feed.social]);

  const glanceStats = [
    {
      id: "source-links",
      count: feed.stats.items,
      label: feed.stats.items === 1 ? "Source Link" : "Source Links",
      description: "News reports, broadcasts and public posts",
      image: MEDIA_IMAGES.glance1,
      imageAlt: "Reporter holding broadcast microphone in front of camera",
    },
    {
      id: "languages",
      count: feed.stats.languages,
      label: feed.stats.languages === 1 ? "Language" : "Languages",
      description: "Reports in English and Indian languages",
      image: MEDIA_IMAGES.glance2,
      imageAlt: "Print newspapers in English and regional languages",
    },
    {
      id: "outlets",
      count: feed.stats.outlets,
      label: feed.stats.outlets === 1 ? "Outlet" : "Outlets",
      description: "News outlets, channels and creators",
      image: MEDIA_IMAGES.glance3,
      imageAlt: "Moksha Sewa volunteers assisting a family",
    },
  ];

  const [mainFeatured, ...sideFeatured] = feed.featured;
  const visibleVideos = showAllVideos ? sections.tv : sections.tv.slice(0, PREVIEW_COUNT);
  const radio = sections.radio[0];
  const podcast = sections.podcast[0];

  const handleShare = async (id: string, title: string, url?: string) => {
    const shareUrl = url || (typeof window !== "undefined" ? `${window.location.origin}/media#${id}` : "/media");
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

  // a press enquiry goes to Admin → Enquiries (as a partnership enquiry marked "Press / media enquiry")
  const handleEnquirySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setEnquirySending(true);
    setEnquiryError("");
    try {
      await websiteSubmissionsApi.partnership({
        name: enquiryForm.name,
        organization: enquiryForm.publication,
        email: enquiryForm.email,
        phone: enquiryForm.phone.replace(/\D/g, "").slice(-10),
        interest: "Press / media enquiry",
        message: [enquiryForm.topic.trim(), enquiryForm.deadline.trim() ? `Deadline: ${enquiryForm.deadline.trim()}` : ""].filter(Boolean).join("\n\n"),
        consent: enquiryForm.consent,
      });
      setEnquirySubmitted(true);
    } catch (error) {
      setEnquiryError(error instanceof Error ? error.message : "Could not send your enquiry. Please try again.");
    } finally {
      setEnquirySending(false);
    }
  };

  const openArchive = (title: string, items: MediaItem[], what: string) => setArchiveModal({ title, badge: links(items.length, what), items });

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-[#08244D]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ═══════════════════════════════════════════════════════
         * 1. HERO — PRESS & MEDIA
         * ═══════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden bg-[#04233B] text-white">
          <div className="relative aspect-[1680/1226] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[60%] xl:w-[62%]">
            <Image
              src={MEDIA_IMAGES.heroInterview}
              alt="Journalist interviewing Moksha leadership"
              fill
              priority
              quality={95}
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover object-[50%_25%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #04233B 0%, rgba(4,35,59,0.8) 6%, rgba(4,35,59,0.2) 16%, rgba(4,35,59,0) 26%)",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#04233B] to-transparent lg:hidden" />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-8 pt-6 sm:px-8 lg:min-h-[480px] lg:items-center lg:py-12 xl:min-h-[520px]">
            <div className="w-full max-w-[470px]">
              <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.12em] text-[#E6BE6C] sm:text-[13px]">
                <span>PRESS &amp; MEDIA</span>
                <span aria-hidden className="h-[2px] w-16 bg-[#C69C46]" />
              </p>

              <h1 className="mt-3 font-extrabold leading-[1.04] tracking-tight text-white">
                <span className="block text-[40px] sm:text-[46px] lg:text-[52px]">Moksha</span>
                <span className="block text-[32px] sm:text-[38px] lg:text-[42px]">in the Media</span>
              </h1>

              <p className="mt-2.5 text-[17px] font-semibold text-white sm:text-[19px]">
                मीडिया में मोक्ष सेवा
              </p>

              <p className="mt-2 max-w-[440px] text-[14.5px] leading-[1.45] text-white/90 sm:text-[16px]">
                Read, watch and listen to coverage of Moksha Sewa and the people who help families through loss.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection(feed.featured.length || sections.tv.length ? "featured-coverage" : "social-media")}
                  className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#E8BF6C] px-5 text-[15px] font-bold text-[#04233B] shadow-sm transition hover:brightness-105"
                >
                  Explore Coverage <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("media-enquiries")}
                  className="inline-flex h-[42px] items-center justify-center rounded-[6px] border border-white/80 bg-transparent px-5 text-[15px] font-semibold text-white transition hover:bg-white/10"
                >
                  Contact Media Team
                </button>
              </div>

              <ul className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] font-medium text-white/90">
                {HERO_PILLS.map((pill, idx) => (
                  <li key={pill} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span aria-hidden className="text-[#E6BE6C]">
                        •
                      </span>
                    )}
                    <span>{pill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 2. COVERAGE AT A GLANCE (counted from the approved items)
         * ═══════════════════════════════════════════════════════ */}
        {feed.stats.items > 0 && (
          <section className="border-y border-[#E6DFD6] bg-[#F5F0EB]">
            <div className="mx-auto grid w-full max-w-7xl items-center gap-4 px-5 py-5 sm:px-8 lg:grid-cols-[0.7fr_2.3fr] lg:gap-6">
              <div className="min-w-0">
                <GoldBar />
                <h2 className="mt-2.5 text-[24px] font-extrabold leading-[1.1] text-[#08244D] sm:text-[27px]">
                  Coverage at
                  <br />a Glance
                </h2>
                {archiveThrough && <p className="mt-1.5 text-[12px] font-medium text-[#475C77]">Archive through {archiveThrough}</p>}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {glanceStats.map((stat) => (
                  <div
                    key={stat.id}
                    className="rounded-[10px] border border-[#DDD7CE] bg-white p-3 shadow-[0_6px_16px_rgba(8,36,77,0.05)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 border-l-[3px] border-[#E0B152] pl-2.5">
                        <p className="text-[28px] font-extrabold leading-none text-[#08244D] sm:text-[30px]">{stat.count}</p>
                        <p className="mt-1 text-[13.5px] font-bold text-[#08244D]">{stat.label}</p>
                      </div>
                      <div className="relative aspect-[248/148] w-[80px] shrink-0 xl:w-[96px] overflow-hidden rounded-[6px]">
                        <Image src={stat.image} alt={stat.imageAlt} fill quality={95} sizes="100px" className="object-cover" />
                      </div>
                    </div>
                    <p className="mt-2 text-[12.5px] leading-snug text-[#4B5F7A]">{stat.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 3. FEATURED COVERAGE + TV & VIDEO
         * ═══════════════════════════════════════════════════════ */}
        {(mainFeatured || sections.tv.length > 0) && (
          <section id="featured-coverage" className="scroll-mt-28 bg-white py-8">
            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
              {mainFeatured && (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <GoldBar />
                      <h2 className="mt-2 text-[24px] font-extrabold text-[#08244D] sm:text-[27px]">Featured Coverage</h2>
                    </div>
                    {allCoverage.length > feed.featured.length && (
                      <OutlineButton onClick={() => openArchive("All Media Coverage", allCoverage, "source")}>
                        View All Media Coverage <ArrowRight className="h-3.5 w-3.5" />
                      </OutlineButton>
                    )}
                  </div>

                  <div className={`mt-4 grid gap-4 ${sideFeatured.length ? "lg:grid-cols-2" : ""}`}>
                    {/* Large card */}
                    <article className="flex min-w-0 flex-col overflow-hidden rounded-[10px] bg-[#0A2350] shadow-[0_10px_24px_rgba(8,36,77,0.14)]">
                      <OpenItem
                        item={mainFeatured}
                        onPlay={setPlayingPost}
                        label={`${reportCta(mainFeatured)}: ${mainFeatured.title}`}
                        className="group relative block aspect-[16/7] w-full overflow-hidden lg:aspect-auto lg:min-h-[220px] lg:flex-1"
                      >
                        <Thumb item={mainFeatured} sizes="(min-width: 1024px) 50vw, 100vw" markClass="size-16" />
                        {playsHere(mainFeatured) && (
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <PlayBadge className="size-14 drop-shadow" />
                          </span>
                        )}
                      </OpenItem>
                      <div className="px-5 pb-4 pt-3 text-white">
                        <p className="text-[14px] font-extrabold uppercase tracking-[0.04em] text-white">{outletOf(mainFeatured)}</p>
                        <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/80">
                          {[SECTION_LABELS[mainFeatured.section], formatDate(mainFeatured.publishedAt)].filter(Boolean).join(" · ")}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-[20px] font-extrabold leading-snug text-white sm:text-[22px]">{mainFeatured.title}</h3>
                        {mainFeatured.summary && <p className="mt-0.5 line-clamp-2 text-[13px] text-[#D7E2EE]">{mainFeatured.summary}</p>}
                        <OpenItem
                          item={mainFeatured}
                          onPlay={setPlayingPost}
                          className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#E6BE6C] hover:underline"
                        >
                          {reportCta(mainFeatured)} <ArrowRight className="h-3.5 w-3.5" />
                        </OpenItem>
                      </div>
                    </article>

                    {/* Stacked cards */}
                    {sideFeatured.length > 0 && (
                      <div className="flex flex-col gap-4">
                        {sideFeatured.map((report) => (
                          <article
                            key={report.id}
                            className="flex flex-1 flex-col gap-3 rounded-[10px] border border-[#D5DEEA] bg-white p-2 shadow-[0_6px_18px_rgba(8,36,77,0.06)] sm:flex-row sm:items-center sm:gap-4"
                          >
                            <OpenItem
                              item={report}
                              onPlay={setPlayingPost}
                              label={`${reportCta(report)}: ${report.title}`}
                              tabIndex={-1}
                              className="relative block aspect-[540/304] w-full shrink-0 overflow-hidden rounded-[7px] sm:aspect-[2/1] sm:w-[42%]"
                            >
                              <Thumb item={report} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 42vw, 100vw" />
                            </OpenItem>
                            <div className="min-w-0 px-2 pb-1 sm:px-0 sm:py-1 sm:pr-3">
                              <p className="truncate text-[14px] font-extrabold uppercase tracking-[0.03em] text-[#08244D]">{outletOf(report)}</p>
                              <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#08244D]/75">
                                {[SECTION_LABELS[report.section], formatDate(report.publishedAt)].filter(Boolean).join(" · ")}
                              </p>
                              <h3 className="mt-1 line-clamp-3 text-[18px] font-extrabold leading-tight text-[#08244D] sm:text-[20px]">{report.title}</h3>
                              <OpenItem
                                item={report}
                                onPlay={setPlayingPost}
                                className="mt-2 inline-flex w-fit items-center gap-1.5 text-[14px] font-bold text-[#C7851B] hover:underline"
                              >
                                {reportCta(report)} <ArrowRight className="h-3.5 w-3.5" />
                              </OpenItem>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* TV & Video */}
              {sections.tv.length > 0 && (
                <div id="tv-video" className={`scroll-mt-28 ${mainFeatured ? "mt-8" : ""}`}>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <GoldBar />
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <h2 className="text-[24px] font-extrabold text-[#08244D] sm:text-[27px]">TV &amp; Video</h2>
                        <span className="rounded-full bg-[#F5E7C8] px-3 py-0.5 text-[12px] font-bold text-[#6B4E1A]">
                          {links(sections.tv.length, "video")}
                        </span>
                      </div>
                    </div>
                    {sections.tv.length > PREVIEW_COUNT && (
                      <OutlineButton onClick={() => setShowAllVideos((prev) => !prev)}>
                        {showAllVideos ? "Show Top 4 Videos" : "View All Video Links"} <ArrowRight className="h-3.5 w-3.5" />
                      </OutlineButton>
                    )}
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {visibleVideos.map((item) => (
                      <CoverageCard key={item.id} item={item} variant="tv" aspect="aspect-video" onPlay={setPlayingPost} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 4. DIGITAL NEWS
         * ═══════════════════════════════════════════════════════ */}
        {sections.digital.length > 0 && (
          <section id="digital-news" className="scroll-mt-28 bg-[#081D45] py-8 text-white">
            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <GoldBar />
                  <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#E6BE6C]">PRESS COVERAGE</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3">
                    <h2 className="text-[26px] font-extrabold text-white sm:text-[30px]">Digital News</h2>
                    <span className="rounded-[6px] border border-white/50 px-2.5 py-0.5 text-[12px] font-semibold text-white">
                      {links(sections.digital.length, "digital news")}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13.5px] text-[#D7E2EE]">Online reports on Moksha Sewa.</p>
                </div>
                {sections.digital.length > PREVIEW_COUNT && (
                  <button
                    type="button"
                    onClick={() => openArchive("Digital News", sections.digital, "digital news")}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D6A13C] bg-transparent px-4 py-1.5 text-[13px] font-semibold text-[#E6BE6C] transition hover:bg-white/10"
                  >
                    View All Digital News <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {sections.digital.slice(0, PREVIEW_COUNT).map((item) => (
                  <CoverageCard key={item.id} item={item} variant="digital" aspect="aspect-[552/240]" onPlay={setPlayingPost} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 5. NEWSPAPERS & BUSINESS MEDIA (each has its own page)
         * ═══════════════════════════════════════════════════════ */}
        {(sections.newspaper.length > 0 || sections.business.length > 0) && (
          <section id="print-business" className="scroll-mt-28 bg-white py-8">
            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
              <GoldBar />
              {sections.newspaper.length > 0 && sections.business.length > 0 && (
                <h2 className="mt-2 text-[24px] font-extrabold text-[#08244D] sm:text-[27px]">Newspapers &amp; Business Media</h2>
              )}

              {[
                {
                  id: "newspapers",
                  heading: "Newspapers",
                  badge: links(sections.newspaper.length, "newspaper"),
                  button: "View All Newspaper Reports",
                  href: "/moksha-in-the-newspapers#newspaper-reports",
                  items: sections.newspaper,
                },
                {
                  id: "business",
                  heading: "Business Media",
                  badge: links(sections.business.length, "business media"),
                  button: "View All Business Media",
                  href: "/business-media#business-reports",
                  items: sections.business,
                },
              ]
                .filter((group) => group.items.length > 0)
                .map((group, groupIdx) => (
                  <div key={group.id} className={groupIdx === 0 ? "mt-3" : "mt-6 border-t border-[#DCE5F2] pt-5"}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {sections.newspaper.length > 0 && sections.business.length > 0 ? (
                          <h3 className="text-[20px] font-extrabold text-[#08244D] sm:text-[22px]">{group.heading}</h3>
                        ) : (
                          <h2 className="text-[24px] font-extrabold text-[#08244D] sm:text-[27px]">{group.heading}</h2>
                        )}
                        <span className="rounded-full bg-[#DCE8F8] px-3 py-0.5 text-[12px] font-semibold text-[#08244D]">{group.badge}</span>
                      </div>
                      <Link
                        href={group.href}
                        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#08244D]/55 bg-white px-4 py-1.5 text-[13px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                      >
                        {group.button}
                      </Link>
                    </div>

                    <div className="mt-3.5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {group.items.slice(0, PREVIEW_COUNT).map((item) => (
                        <CoverageCard key={item.id} item={item} variant="print" aspect="aspect-[548/218]" onPlay={setPlayingPost} />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 6. RADIO COVERAGE (the newest; View More lists them all)
         * ═══════════════════════════════════════════════════════ */}
        {radio && (
          <section id="radio-coverage" className="scroll-mt-28 bg-[#071B36] py-8 text-white">
            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <GoldBar />
                  <h2 className="mt-2 text-[26px] font-extrabold text-white sm:text-[30px]">Radio Coverage</h2>
                  <p className="mt-0.5 text-[13.5px] text-[#D7E2EE]">Radio interviews and on-air features about Moksha Sewa.</p>
                </div>
                {sections.radio.length > 1 && (
                  <button
                    type="button"
                    onClick={() => openArchive("Radio Coverage", sections.radio, "radio")}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D6A13C] bg-transparent px-4 py-1.5 text-[13px] font-semibold text-[#E6BE6C] transition hover:bg-white/10"
                  >
                    View More <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-4 grid overflow-hidden rounded-[12px] border border-[#2A4A72] bg-[#0A2342] shadow-[0_14px_32px_rgba(0,0,0,0.3)] lg:grid-cols-[36%_1fr]">
                <div className="relative aspect-[858/664] w-full lg:aspect-auto lg:min-h-[300px]">
                  {radio.image ? (
                    <Image src={radio.image} alt={radio.imageAlt || radio.title} fill sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover" />
                  ) : (
                    <Image src={MEDIA_IMAGES.radioStudio} alt="Broadcast microphone in a radio studio" fill quality={95} sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover" />
                  )}
                </div>

                <div className="flex flex-col justify-center px-5 py-5 sm:px-7">
                  <span className="w-fit rounded-[5px] border border-[#C69C46]/60 bg-[#C69C46]/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#F0CD85]">
                    {outletOf(radio)}
                  </span>

                  <h3 className="mt-2.5 text-[24px] font-extrabold text-white sm:text-[28px]">{radio.title}</h3>
                  {radio.summary && <p className="mt-0.5 text-[14px] leading-relaxed text-[#D7E2EE]">{radio.summary}</p>}

                  <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    {[
                      { label: "Station / Show", value: outletOf(radio) },
                      { label: "Date", value: formatDate(radio.publishedAt) },
                      { label: "Language", value: radio.language },
                      { label: "Duration", value: formatDuration(radio.durationSec) },
                    ]
                      .filter((entry) => entry.value)
                      .map((entry) => (
                        <div key={entry.label} className="border-t border-white/15 py-2">
                          <dt className="text-[12.5px] text-[#C8D7E6]">{entry.label}</dt>
                          <dd className="text-[14px] font-bold text-white">{entry.value}</dd>
                        </div>
                      ))}
                  </dl>

                  <OpenItem
                    item={radio}
                    onPlay={setPlayingPost}
                    className="mt-2 flex w-fit items-center gap-3 rounded-[8px] border border-[#2A4A72] bg-[#0F2D52] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#143a68]"
                  >
                    <Headphones className="h-4 w-4 shrink-0 text-[#E6BE6C]" />
                    <span>Listen to the recording</span>
                  </OpenItem>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 7. PODCASTS & AUDIO BRIEFS (the newest; View All → /audio-podcasts)
         * ═══════════════════════════════════════════════════════ */}
        {podcast && (
          <section id="podcasts" className="scroll-mt-28 border-b border-[#E6DFD6] bg-[#F5F0EB] py-8">
            <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <GoldBar />
                  <h2 className="mt-2 text-[24px] font-extrabold text-[#08244D] sm:text-[27px]">Podcasts &amp; Audio Briefs</h2>
                  <p className="mt-0.5 text-[13.5px] text-[#4B5F7A]">Listen to conversations and news briefs featuring Moksha Sewa.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#08244D]">
                    <Headphones className="h-4 w-4 text-[#08244D]" />
                    <span>
                      {sections.podcast.length} {sections.podcast.length === 1 ? "EPISODE" : "EPISODES"}
                    </span>
                  </p>
                  <Link
                    href="/audio-podcasts"
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#08244D]/55 bg-white px-4 py-1.5 text-[13px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                  >
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <article className="mt-4 grid gap-4 overflow-hidden rounded-[12px] border border-[#E2D9CC] bg-white p-2.5 shadow-[0_8px_22px_rgba(8,36,77,0.07)] sm:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr]">
                <div className="relative aspect-[856/452] w-full overflow-hidden rounded-[8px]">
                  {podcast.image ? (
                    <Image src={podcast.image} alt={podcast.imageAlt || podcast.title} fill sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />
                  ) : (
                    <Image src={MEDIA_IMAGES.podcastMic} alt="Podcast microphone and headphones" fill quality={95} sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />
                  )}
                </div>

                <div className="flex flex-col justify-between px-2 pb-1 sm:py-1 sm:pr-4">
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#5D708A]">{outletOf(podcast)}</p>
                    <h3 className="mt-0.5 text-[18px] font-extrabold leading-snug text-[#08244D] sm:text-[21px]">{podcast.title}</h3>
                    {podcast.summary && <p className="mt-1 line-clamp-3 max-w-[660px] text-[13.5px] leading-relaxed text-[#4B5F7A]">{podcast.summary}</p>}
                  </div>

                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-[#EDF1F6] pt-2.5">
                    <p className="text-[13px] font-medium text-[#4B5F7A]">
                      {[formatDate(podcast.publishedAt), podcast.language, formatDuration(podcast.durationSec)].filter(Boolean).join(" · ")}
                    </p>
                    <OpenItem
                      item={podcast}
                      onPlay={setPlayingPost}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#08244D] px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-[#0C3168]"
                    >
                      <Headphones className="h-4 w-4" />
                      Listen
                    </OpenItem>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════
         * 8. SOCIAL MEDIA & REELS
         * ═══════════════════════════════════════════════════════ */}
        <section id="social-media" className="scroll-mt-28 bg-white py-8">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <GoldBar />
                <h2 className="mt-2 text-[26px] font-extrabold text-[#08244D] sm:text-[30px]">Social Media &amp; Reels</h2>
                <p className="mt-0.5 text-[14px] text-[#3F5370]">
                  Short videos and social posts featuring Moksha Sewa.
                </p>
              </div>
              {/* The full list, found by itself and approved in Admin → Media Feed */}
              <Link
                href="/media/social-media-reels"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#08244D]/55 bg-white px-4 py-1.5 text-[13px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {socialPlatforms.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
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
                        className={`h-8 rounded-full px-4 text-[13px] font-semibold transition ${active
                          ? "bg-[#0A2A5E] text-white"
                          : "border border-[#C9D5E5] bg-[#F3F6FA] text-[#08244D] hover:border-[#08244D]"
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
                    className="h-9 w-[200px] cursor-pointer appearance-none rounded-[8px] border border-[#9FB0C8] bg-white pl-3.5 pr-8 text-[13px] font-medium text-[#08244D] outline-none focus:border-[#08244D]"
                  >
                    <option value="all">All Platforms</option>
                    {socialPlatforms.map((platform) => (
                      <option key={platform} value={platform}>
                        {PLATFORM_NAMES[platform]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#08244D]"
                  />
                </div>
              </div>
            )}

            {filteredSocial.length === 0 ? (
              <p className="mt-6 rounded-[10px] border border-dashed border-[#C9D5E5] py-10 text-center text-[14px] text-[#3F5370]">
                New posts and videos will appear here soon.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredSocial.map((post) => {
                  const video = isVideo(post);
                  const metrics = socialMetrics(post);
                  const cta = socialCta(post);
                  const who = post.sourceName && post.author ? `${post.sourceName} (${post.author})` : post.sourceName || post.author;
                  const date = formatDate(post.publishedAt);
                  return (
                    <article
                      key={post.id}
                      className="flex min-w-0 flex-col overflow-hidden rounded-[10px] border border-[#D5DEEA] bg-white shadow-[0_4px_12px_rgba(8,36,77,0.06)]"
                    >
                      <div className="relative aspect-[554/212] w-full bg-[#0A2A5E]">
                        {post.image ? (
                          <Image
                            src={post.image}
                            alt={post.imageAlt || post.title}
                            fill
                            sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-white/90">
                            <PlatformMark platform={post.platform} className="size-12" />
                          </span>
                        )}
                        {video && (
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <PlayBadge className="size-12 drop-shadow" />
                          </span>
                        )}
                        {playsHere(post) ? (
                          <button
                            type="button"
                            onClick={() => setPlayingPost(post)}
                            aria-label={`Play ${post.title}`}
                            className="absolute inset-0 cursor-pointer transition hover:bg-white/10"
                          />
                        ) : (
                          <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={-1}
                            aria-hidden
                            className="absolute inset-0 transition hover:bg-white/10"
                          />
                        )}
                      </div>

                      <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
                        <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug text-[#08244D]" title={post.title}>
                          {post.title}
                        </h3>
                        <div className="mt-1 space-y-0.5 text-[12px] text-[#3F5370]">
                          {who && (
                            <p className="flex items-center gap-1.5">
                              <UserRound className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{who}</span>
                            </p>
                          )}
                          <p className="flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{[PLATFORM_NAMES[post.platform], date].filter(Boolean).join(" · ")}</span>
                          </p>
                        </div>

                        {metrics.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-0.5 rounded-[6px] bg-[#F1F4F8] px-2 py-1.5 text-[11px] text-[#3F5370]">
                            {metrics.map((metric, index) => {
                              const MetricIcon = metricIcon(metric);
                              return (
                                <span key={metric} className="inline-flex items-center gap-1 whitespace-nowrap">
                                  <MetricIcon className="h-3 w-3 shrink-0" />
                                  <span>{metric}</span>
                                  {/* Trailing dot, so a wrapped line never starts with a separator. */}
                                  {index < metrics.length - 1 && <span aria-hidden className="ml-0.5">·</span>}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-auto flex items-center justify-between gap-1.5 pt-2.5">
                          <button
                            type="button"
                            onClick={() => handleShare(post.id, post.title, post.url)}
                            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[5px] border border-[#08244D]/40 bg-white px-2.5 text-[12.5px] font-semibold text-[#08244D] transition hover:bg-[#F4F7FB]"
                          >
                            {copiedId === post.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" /> Copied
                              </>
                            ) : (
                              <>
                                <Forward className="h-3.5 w-3.5" /> Share
                              </>
                            )}
                          </button>
                          {playsHere(post) ? (
                            <button
                              type="button"
                              onClick={() => setPlayingPost(post)}
                              className="inline-flex h-8 min-w-0 items-center gap-1 whitespace-nowrap rounded-[5px] bg-[#0A2A5E] px-2.5 text-[12.5px] font-bold text-white transition hover:bg-[#0C3168]"
                            >
                              {cta} <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 min-w-0 items-center gap-1 whitespace-nowrap rounded-[5px] bg-[#0A2A5E] px-2.5 text-[12.5px] font-bold text-white transition hover:bg-[#0C3168]"
                            >
                              {cta} <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}


            {feed.social.length > SOCIAL_PREVIEW_COUNT && (
              <div className="mt-4 flex justify-center">
                <Link
                  href="/media/social-media-reels"
                  className="inline-flex h-11 items-center gap-2 rounded-[8px] border-[1.5px] border-[#0A2A5E] bg-white px-14 text-[16px] font-bold text-[#08244D] transition hover:bg-[#F4F7FB]"
                >
                  Load More <ChevronDown className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 9. PRESS & MEDIA ENQUIRIES
         * ═══════════════════════════════════════════════════════ */}
        <section id="media-enquiries" className="scroll-mt-28 bg-[#0A2540] text-white">
          <div className="mx-auto grid w-full max-w-7xl items-stretch gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_42%] lg:gap-0 lg:py-10">
            <div className="flex flex-col justify-center lg:pr-8">
              <GoldBar className="w-14" />
              <p className="mt-2.5 text-[13px] font-bold uppercase tracking-[0.14em] text-[#E6BE6C]">MEDIA DESK</p>
              <h2 className="mt-1 text-[30px] font-extrabold leading-tight text-white sm:text-[36px]">
                Press &amp; Media Enquiries
              </h2>
              <p className="mt-2 max-w-[560px] text-[15px] leading-relaxed text-white/90 sm:text-[16px]">
                Contact the Moksha Sewa media team for interviews, official statements or press materials about
                Moksha Sewa.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] font-medium text-white">
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-[18px] w-[18px]" /> Interview Requests
                </span>
                <span aria-hidden className="hidden h-5 w-px bg-white/35 sm:inline-block" />
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-[18px] w-[18px]" /> Press Materials
                </span>
                <span aria-hidden className="hidden h-5 w-px bg-white/35 sm:inline-block" />
                <span className="inline-flex items-center gap-2">
                  <Upload className="h-[18px] w-[18px]" /> Coverage Submissions
                </span>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setEnquirySubmitted(false);
                    setEnquiryError("");
                    setEnquiryOpen(true);
                  }}
                  className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[6px] bg-[#E8BF6C] px-6 text-[16px] font-bold text-[#05253A] shadow-sm transition hover:brightness-105"
                >
                  Send a Press Enquiry <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2 text-[13px] text-white/85">Share your publication, topic and deadline.</p>
              </div>
            </div>

            <div className="relative aspect-[1096/726] w-full overflow-hidden rounded-[12px] lg:aspect-auto lg:min-h-[300px] lg:rounded-l-none">
              <Image
                src={MEDIA_IMAGES.mediaDeskWoman}
                alt="Moksha media coordinator smiling at her desk"
                fill
                quality={95}
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover object-[60%_30%]"
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, #0A2540 0%, rgba(10,37,64,0.7) 8%, rgba(10,37,64,0.15) 22%, rgba(10,37,64,0) 34%)",
                }}
              />
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 10. MEDIA COVERAGE FAQS
         * ═══════════════════════════════════════════════════════ */}
        <section id="media-faqs" className="scroll-mt-28 bg-white py-10">
          <div className="mx-auto grid w-full max-w-7xl items-start gap-8 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
            <div>
              <GoldBar />
              <p className="mt-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#3F5370]">QUICK ANSWERS</p>
              <h2 className="mt-1 text-[30px] font-bold leading-[1.12] text-[#08244D] sm:text-[36px]">
                Media Coverage
                <br />
                FAQs
              </h2>
              <p className="mt-2 text-[14px] text-[#3F5370]">Find original sources and get help with archive listings.</p>

              <div className="relative mt-5 aspect-[816/426] w-full overflow-hidden rounded-[10px]">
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

            <div className="flex flex-col">
              {MEDIA_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={
                      isOpen ? "rounded-[8px] border border-[#BCD3EE] bg-[#EAF3FD]" : "border-b border-[#D5DEEA] bg-white"
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                    >
                      <span className="text-[15px] font-medium text-[#08244D] sm:text-[16px]">{faq.question}</span>
                      {isOpen ? (
                        <Minus className="h-5 w-5 shrink-0 text-[#08244D]" />
                      ) : (
                        <Plus className="h-5 w-5 shrink-0 text-[#08244D]" />
                      )}
                    </button>
                    {isOpen && <div className="-mt-1 px-4 pb-3.5 text-[14px] leading-relaxed text-[#3F5370]">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />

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
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#E6BE6C]">{archiveModal.badge}</span>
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
                <div key={entry.id} className="flex flex-col justify-between rounded-[8px] border border-[#DCE4EF] bg-[#FAFBFD] p-3">
                  <div>
                    <p className="text-[11px] font-extrabold text-[#C7851B]">
                      {outletOf(entry)} · {SECTION_LABELS[entry.section]}
                    </p>
                    <h4 className="mt-0.5 text-[13.5px] font-bold text-[#08244D]">{entry.title}</h4>
                    {entry.summary && <p className="mt-1 line-clamp-3 text-[11.5px] text-[#4B5F7A]">{entry.summary}</p>}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[#E4EBF3] pt-2 text-[11px]">
                    <span className="text-[#5D708A]">{[entry.language, formatDate(entry.publishedAt)].filter(Boolean).join(" · ")}</span>
                    <OpenItem
                      item={entry}
                      onPlay={(item) => {
                        setArchiveModal(null);
                        setPlayingPost(item);
                      }}
                      className="font-bold text-[#08244D] underline hover:text-[#C7851B]"
                    >
                      {reportCta(entry)}
                    </OpenItem>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {playingPost && <VideoModal item={playingPost} onClose={() => setPlayingPost(null)} />}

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
                <h4 className="mt-3 text-[16px] font-extrabold text-[#08244D]">Press Enquiry Received</h4>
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
                    Phone*
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      title="A 10-digit Indian mobile number"
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="10-digit mobile"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                </div>
                <label className="block text-[12px] font-semibold text-[#08244D]">
                    Deadline
                    <input
                      value={enquiryForm.deadline}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, deadline: e.target.value }))}
                      placeholder="e.g., Today, 6 PM IST"
                      className="mt-1 h-8 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 text-[12.5px] outline-none focus:border-[#08244D]"
                    />
                  </label>
                <label className="block text-[12px] font-semibold text-[#08244D]">
                  Topic / request*
                  <textarea
                    required
                    rows={3}
                    minLength={10}
                    maxLength={2800}
                    value={enquiryForm.topic}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, topic: e.target.value }))}
                    placeholder="Share your publication, topic and deadline"
                    className="mt-1 w-full rounded-[6px] border border-[#D7E0EC] bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-[#08244D]"
                  />
                </label>
                <label className="flex items-start gap-2 text-[11.5px] text-[#4B5F7A]">
                  <input
                    type="checkbox"
                    required
                    checked={enquiryForm.consent}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, consent: e.target.checked }))}
                    className="mt-0.5"
                  />
                  <span>I agree that Moksha Sewa may contact me about this enquiry.</span>
                </label>
                {enquiryError && <p className="text-[12px] font-medium text-[#B42318]">{enquiryError}</p>}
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
                    disabled={enquirySending}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#08244D] px-3.5 py-1.5 text-[12px] font-bold text-white disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" /> {enquirySending ? "Sending…" : "Submit Enquiry"}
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
