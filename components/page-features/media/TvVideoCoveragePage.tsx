"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Play, Search } from "lucide-react";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { VideoModal } from "@/components/page-features/media-social/VideoModal";
import { LikeButton } from "@/components/page-features/media-social/LikeButton";
import { ShareButton } from "@/components/page-features/media-social/ShareButton";
import { useMediaFeed } from "@/lib/mediaFeed";
import { byPosition, formatDate, formatDuration, playsHere, type MediaFeed, type MediaItem } from "@/lib/mediaFeed.core";
import { FeedThumb, languageOf, languagesOf, openLabel, outletOf } from "./feedItem";

// /media/tv-video (View All of /media → TV & Video Coverage): what Admin → Media Feed approved for the TV & Video
// section, the same items as /media shows there. Filters come from the items themselves (who made it, its language), so an
// empty filter never shows. A YouTube video or an uploaded video plays on this page; any other opens on its site.

type Category = "all" | "news" | "official";
const CATEGORY_NAMES: Record<Category, string> = { all: "All Coverage", news: "News Channels", official: "Official Videos" };
const PAGE_SIZE = 12;

/** Exactly the TV & Video section (the same items as /media's TV & Video, in the admin's order). An official video
 *  shows here when Admin → Media Feed puts it in TV & Video; Social videos stay on Social Media & Reels. */
const videosOf = (feed: MediaFeed): MediaItem[] => [...feed.sections.tv].sort(byPosition);

export default function TvVideoCoveragePage({ initialFeed }: { initialFeed: MediaFeed }) {
  const feed = useMediaFeed(initialFeed);
  const [category, setCategory] = useState<Category>("all");
  const [language, setLanguage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [playing, setPlaying] = useState<MediaItem | null>(null);

  const videos = useMemo(() => videosOf(feed), [feed]);
  const categories = useMemo(() => {
    const has = (c: Category) => videos.some((item) => (c === "official" ? item.official : !item.official));
    return (["all", "news", "official"] as Category[]).filter((c) => c === "all" || has(c));
  }, [videos]);
  const languages = useMemo(() => languagesOf(videos), [videos]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((item) => {
      if (category === "official" && !item.official) return false;
      if (category === "news" && item.official) return false;
      if (language && languageOf(item) !== language) return false;
      return !q || [item.title, outletOf(item), item.summary ?? "", languageOf(item)].some((text) => text.toLowerCase().includes(q));
    });
  }, [videos, category, language, searchQuery]);

  const filtering = category !== "all" || !!language || !!searchQuery.trim();
  const resetFilters = () => {
    setCategory("all");
    setLanguage("");
    setSearchQuery("");
    setShown(PAGE_SIZE);
  };

  const scrollToArchive = () => {
    document.getElementById("media-archive")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pill = (active: boolean) =>
    `cursor-pointer rounded-full px-3.5 py-1 text-[12.5px] font-semibold transition ${active ? "bg-[#08244D] text-white" : "border border-slate-300 bg-white text-[#111] hover:bg-slate-50"
    }`;

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#111]">
      <Topbar />
      <Navbar />

      <main className="pt-[108px]">
        {/* Hero Section */}
        <section className="relative isolate overflow-hidden bg-[#002955] text-white">
          <div className="relative mx-auto w-full lg:min-h-[420px] xl:min-h-[460px]">
            <div className="absolute inset-y-0 right-0 hidden w-full overflow-hidden md:block lg:w-[64%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/media/tv-hero-camera-4k.jpg" alt="" className="h-full w-full object-cover object-right" />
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
                <Link href="/media" className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#eab33d] transition hover:text-white">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Media
                </Link>
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#eab33d] sm:text-[13.5px]">TV &amp; VIDEO COVERAGE</p>
                <h1 className="mt-2 text-[30px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[36px] lg:text-[41px]">Moksha Sewa in the Media</h1>
                <p className="mt-2.5 text-[15.5px] font-medium leading-[1.5] !text-white sm:text-[17px]">
                  Television bulletins, online video reports and our own videos on free, dignified last rites for the needy and unclaimed.
                </p>
                {videos.length > 0 && (
                  <button
                    type="button"
                    onClick={scrollToArchive}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[#E8BA54] px-5 py-2.5 text-[14px] font-bold text-[#08244D] shadow-sm transition hover:bg-[#f0c667]"
                  >
                    Watch Video Coverage <ArrowRight className="h-4 w-4" />
                  </button>
                )}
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
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A87E2A]">MEDIA ARCHIVE</span>
                </div>
                <h2 className="mt-1.5 text-[24px] font-extrabold text-[#111] sm:text-[28px]">TV &amp; Video Coverage</h2>
                <p className="mt-0.5 text-[13px] text-[#333]">
                  {videos.length ? `${videos.length} video link${videos.length === 1 ? "" : "s"}.` : "Watch television bulletins, online reports and our own videos."}
                </p>
              </div>

              {videos.length > 0 && (
                <div className="relative w-full lg:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShown(PAGE_SIZE);
                    }}
                    placeholder="Search videos and channels"
                    aria-label="Search videos and channels"
                    className="w-full rounded-full border border-slate-300 bg-white py-1.5 pl-9 pr-3.5 text-[12.5px] text-[#111] placeholder:text-slate-400 focus:border-[#08244D] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Filter Pills: only the ones with videos */}
            {videos.length > 0 && (categories.length > 2 || languages.length > 1) && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {categories.length > 2 &&
                  categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={category === c}
                      onClick={() => {
                        setCategory(c);
                        setShown(PAGE_SIZE);
                      }}
                      className={pill(category === c)}
                    >
                      {CATEGORY_NAMES[c]}
                    </button>
                  ))}
                {languages.length > 1 && (
                  <>
                    {categories.length > 2 && <span aria-hidden className="mx-1 h-5 w-px bg-slate-300" />}
                    {["", ...languages].map((lang) => (
                      <button
                        key={lang || "any"}
                        type="button"
                        aria-pressed={language === lang}
                        onClick={() => {
                          setLanguage(lang);
                          setShown(PAGE_SIZE);
                        }}
                        className={pill(language === lang)}
                      >
                        {lang || "All Languages"}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            {videos.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-[13px] text-[#333]">
                Video coverage will appear here soon. Meanwhile, see{" "}
                <Link href="/media" className="font-semibold text-[#111] underline">
                  all our media coverage
                </Link>
                .
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-[13px] text-[#333]">
                No matching videos found.{" "}
                {filtering && (
                  <button type="button" onClick={resetFilters} className="cursor-pointer font-semibold text-[#111] underline">
                    Show all videos
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredItems.slice(0, shown).map((item) => (
                    <VideoCard key={item.id} item={item} onPlay={setPlaying} />
                  ))}
                </div>
                {filteredItems.length > shown && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShown((n) => n + PAGE_SIZE)}
                      className="cursor-pointer rounded-[8px] border border-[#08244D] px-5 py-2 text-[13px] font-bold text-[#111] transition hover:bg-[#08244D] hover:text-white"
                    >
                      Show more ({filteredItems.length - shown} more)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

function VideoCard({ item, onPlay }: { item: MediaItem; onPlay: (item: MediaItem) => void }) {
  const here = playsHere(item);
  const date = formatDate(item.publishedAt);
  const duration = formatDuration(item.durationSec);
  const badge = [item.official ? "Official video" : languageOf(item), date].filter(Boolean).join(" • ");

  const card = (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
      <div className="relative aspect-video w-full overflow-hidden bg-[#061D3E]">
        <FeedThumb item={item} hasOverlay sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="object-cover object-center transition duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-[#061D3E]/20" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#061D3E]/70 text-white shadow-md backdrop-blur-[1px]">
            <Play className="ml-0.5 h-5 w-5 fill-white" />
          </span>
        </div>
        {duration && (
          <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">{duration}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <span className="inline-flex w-fit rounded-md bg-[#F7ECD4] px-2 py-0.5 text-[10.5px] font-bold text-[#5c420f]">{badge}</span>
        <h3 className="mt-2 line-clamp-1 text-[14px] font-extrabold text-[#111]">{outletOf(item)}</h3>
        <p className="mt-0.5 line-clamp-3 flex-1 text-[12.5px] leading-snug text-[#333]">{item.title}</p>
        <span className="mt-2 inline-flex items-center gap-1 pr-24 text-[12.5px] font-bold text-[#111]">
          {here ? (
            <>
              Watch Video <ArrowRight className="h-3 w-3" />
            </>
          ) : (
            <>
              {openLabel(item, "Watch")} <ExternalLink className="h-3 w-3" />
            </>
          )}
        </span>
      </div>
    </article>
  );

  // the like sits on the card, outside its link (a button cannot be inside a link)
  return (
    <div className="relative h-full">
      {here ? (
        <button type="button" onClick={() => onPlay(item)} aria-label={`Play: ${item.title}`} className="group block h-full w-full cursor-pointer">
          {card}
        </button>
      ) : (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block h-full">
          {card}
        </a>
      )}
      <span className="absolute right-2 bottom-2 flex items-center gap-1.5">
        <LikeButton item={item} className="!text-[10.5px]" />
        <ShareButton itemId={item.id} url={item.url} title={item.title} label="Share" copiedText="Link copied" className="size-[26px]" />
      </span>
    </div>
  );
}
