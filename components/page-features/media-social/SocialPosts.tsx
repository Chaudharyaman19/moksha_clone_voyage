"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { formatCount, formatDate, formatDuration, playsHere, type MediaItem } from "@/lib/mediaFeed.core";
import { texts, usePageSection } from "./cms";
import { MEDIA_SOCIAL_PAGE, POSTS } from "./content";
import { ArrowRightIcon, PlatformMark, PlayBadge, SearchIcon } from "./icons";
import { ShareButton } from "./ShareButton";
import { VideoModal } from "./VideoModal";
import { LikeButton } from "./LikeButton";

// "Social Posts, Videos & Discussions": the social items of Admin → Media Feed, with the filter tabs and search.
// Words: Pages & CMS → Social Media & Reels → Social Posts. Laptop and up: the design's sizes in "d" (1/1024 width).

const STEP = 10;
const TABS = ["short", "youtube", "x", "linkedin", "community", "official"] as const;
type Tab = "" | (typeof TABS)[number];
type Words = typeof POSTS;

const PLATFORM_META: Partial<Record<MediaItem["platform"], "instagramMeta" | "facebookMeta" | "linkedinMeta" | "podcastMeta">> = {
  instagram: "instagramMeta",
  facebook: "facebookMeta",
  linkedin: "linkedinMeta",
  podcast: "podcastMeta",
};

/** "260 Likes · 52 Replies · 27 Reposts" (X says replies / reposts; the others comments / shares) */
function statsLine(item: MediaItem, c: Words): string {
  const s = item.stats;
  if (!s) return "";
  const x = item.platform === "x";
  return [
    [s.likes, c.likesLabel],
    [s.comments, x ? c.repliesLabel : c.commentsLabel],
    [s.shares, x ? c.repostsLabel : c.sharesLabel],
    [s.views, c.viewsLabel],
  ]
    .filter(([n]) => typeof n === "number")
    .map(([n, label]) => `${formatCount(n as number)} ${label}`)
    .join(" · ");
}

/** "Web reel · Odia · 29 Nov 2026" */
function metaLine(item: MediaItem, c: Words): string {
  const kind =
    item.format === "short" && !PLATFORM_META[item.platform] ? (item.platform === "youtube" ? c.youtubeShortMeta : c.shortMeta)
    : item.platform === "youtube" ? (item.official ? c.officialVideoMeta : c.videoMeta)
    : item.platform === "x" ? c.xMeta
    : PLATFORM_META[item.platform] ? `${c[PLATFORM_META[item.platform]!]}${item.format === "short" ? ` ${c.reelSuffix}` : ""}`
    : item.format === "thread" || item.platform === "reddit" ? c.threadMeta
    : c.postMeta;
  return [kind, item.language, formatDate(item.publishedAt)].filter(Boolean).join(" · ");
}

function buttonLabel(item: MediaItem, c: Words): string {
  if (item.platform === "podcast") return c.listenLabel;
  if (item.format === "short") return c.watchReelLabel;
  if (item.format === "video") return c.watchVideoLabel;
  if (item.format === "thread" || item.platform === "reddit") return c.viewThreadLabel;
  return c.viewPostLabel;
}

export function SocialPosts({ items }: { items: MediaItem[] }) {
  const saved = usePageSection<object>(MEDIA_SOCIAL_PAGE, "posts");
  const [tab, setTab] = useState<Tab>("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(STEP);
  const [playing, setPlaying] = useState<MediaItem | null>(null);
  const c = texts(saved, POSTS);

  const labels: Record<(typeof TABS)[number], string> = { short: c.shortLabel, youtube: c.youtubeLabel, x: c.xLabel, linkedin: c.linkedinLabel, community: c.communityLabel, official: c.officialLabel };
  // a tab with nothing in it is not shown
  const tabs = useMemo(() => TABS.filter((t) => items.some((item) => item.tabs.includes(t))), [items]);
  const activeTab: Tab = tab && tabs.includes(tab) ? tab : "";

  const q = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      (!activeTab || item.tabs.includes(activeTab)) &&
      (!q || `${item.title} ${item.sourceName ?? ""} ${item.subtitle ?? ""} ${item.summary ?? ""}`.toLowerCase().includes(q)),
  );
  const visible = filtered.slice(0, shown);

  if (saved === null) return null;

  return (
    <section id="posts" aria-labelledby="posts-title" className="scroll-mt-24 pt-10 xl:scroll-mt-[calc(var(--d)*70)] xl:pt-[calc(var(--d)*37)]">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 xl:mx-auto xl:w-[calc(var(--d)*934)] xl:max-w-none xl:px-0">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between xl:pl-[calc(var(--d)*8)]">
          <h2 id="posts-title" className="text-[26px] leading-[1.2] font-normal text-[#111] [font-size-adjust:none] sm:text-[30px] xl:text-[calc(var(--t)*30.5)] xl:leading-[calc(var(--t)*36)]">
            {c.title}
          </h2>
          <label className="relative block w-full md:w-[320px] xl:w-[calc(var(--d)*302)] xl:shrink-0">
            <span className="sr-only">{c.searchPlaceholder}</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-[#1a1a1a] xl:left-[calc(var(--d)*13)] xl:size-[calc(var(--d)*17)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShown(STEP);
              }}
              placeholder={c.searchPlaceholder}
              className="h-11 w-full rounded-lg border border-[#cfd2e6] bg-[#f7f7f9] pr-4 pl-10 text-[15px] text-[#111] outline-none transition placeholder:text-[#6b6e7c] focus:border-[#002854] focus:ring-2 focus:ring-[#002854]/15 xl:h-[calc(var(--d)*33)] xl:rounded-[calc(var(--d)*8)] xl:pl-[calc(var(--d)*38)] xl:text-[calc(var(--t)*14.5)]"
            />
          </label>
        </div>

        {tabs.length > 0 && (
          <div role="tablist" aria-label={c.title} className="scrollbar-hide mt-5 flex gap-3 overflow-x-auto pb-1 xl:mt-[calc(var(--d)*19)] xl:gap-[calc(var(--d)*13)] xl:pl-[calc(var(--d)*7)]">
            {([{ key: "" as Tab, label: c.allLabel }, ...tabs.map((t) => ({ key: t as Tab, label: labels[t] }))]).map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key || "all"}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(t.key);
                    setShown(STEP);
                  }}
                  className={`h-[30px] shrink-0 rounded-lg border px-3 text-[13px] font-normal whitespace-nowrap transition xl:h-[calc(var(--d)*26)] xl:rounded-[calc(var(--d)*7)] xl:px-[calc(var(--d)*12.5)] xl:text-[calc(var(--t)*12.5)] ${
                    active ? "border-[#002854] bg-[#002854] text-white" : "border-[#d3d6e8] bg-white text-[#111] hover:border-[#002854]/50"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}

        {visible.length === 0 ? (
          <p className="py-14 text-center text-[16px] text-[#3a3d4a]">{c.emptyText}</p>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 md:grid-cols-3 xl:mt-[calc(var(--d)*25)] xl:grid-cols-5 xl:gap-[calc(var(--d)*6)]">
            {visible.map((item) => (
              <li key={item.id}>
                <PostCard item={item} c={c} onPlay={setPlaying} />
              </li>
            ))}
          </ul>
        )}

        {filtered.length > shown && (
          <div className="mt-7 flex justify-center xl:mt-[calc(var(--d)*22)]">
            <button
              type="button"
              onClick={() => setShown((n) => n + STEP)}
              className="inline-flex h-11 items-center gap-2.5 rounded-lg border-[1.5px] border-[#0b1a3c] bg-white px-7 text-[15px] font-normal text-[#111] transition hover:bg-[#f3f4fa] xl:h-[calc(var(--d)*40)] xl:gap-[calc(var(--d)*10)] xl:rounded-[calc(var(--d)*8)] xl:px-[calc(var(--d)*30)] xl:text-[calc(var(--t)*15)]"
            >
              {c.loadMoreLabel}
              <ArrowRightIcon className="size-4 rotate-90 xl:size-[calc(var(--d)*16)]" />
            </button>
          </div>
        )}
      </div>
      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </section>
  );
}

function PostCard({ item, c, onPlay }: { item: MediaItem; c: Words; onPlay: (item: MediaItem) => void }) {
  const video = item.format === "short" || item.format === "video";
  const inPage = playsHere(item);
  const duration = formatDuration(item.durationSec);
  const label = buttonLabel(item, c);

  const open = (e: React.MouseEvent) => {
    if (!inPage) return;
    e.preventDefault();
    onPlay(item);
  };

  return (
    <article className="flex h-full flex-col rounded-[10px] border border-[#dfe3f0] bg-white p-1.5 shadow-[0_6px_18px_-14px_rgb(11_26_60/0.35)] xl:rounded-[calc(var(--d)*10)] xl:p-[calc(var(--d)*6)]">
      <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={open} tabIndex={-1} aria-hidden className="group relative block aspect-[1.3/1] overflow-hidden rounded-lg bg-[#002854] xl:rounded-[calc(var(--d)*8)]">
        {item.image ? (
          <Image src={item.image} alt={item.imageAlt || item.title} fill sizes="(min-width: 1280px) 18vw, (min-width: 768px) 33vw, (min-width: 480px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <span className="flex size-full items-center justify-center text-white/90">
            <PlatformMark platform={item.platform} className="size-1/3" />
          </span>
        )}
        {video && <PlayBadge className="absolute top-1/2 left-1/2 size-[27%] max-w-16 -translate-x-1/2 -translate-y-1/2 drop-shadow transition group-hover:scale-110" />}
        {video && duration && (
          <span className="absolute right-2 bottom-2 rounded-md bg-black/65 px-1.5 py-0.5 text-[12px] leading-tight font-normal text-white xl:right-[calc(var(--d)*7)] xl:bottom-[calc(var(--d)*7)] xl:rounded-[calc(var(--d)*5)] xl:px-[calc(var(--d)*6)] xl:text-[calc(var(--t)*12.5)]">
            {duration}
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col px-2.5 pt-3 pb-2 xl:px-[calc(var(--d)*6)] xl:pt-[calc(var(--d)*10)] xl:pb-[calc(var(--d)*4)]">
        {(item.sourceName || item.author) && (
          <p className="truncate text-[12.5px] leading-snug font-normal text-[#111] xl:text-[calc(var(--t)*12)] xl:leading-[calc(var(--t)*16)]">
            {item.sourceName && item.author ? `${item.sourceName} (${item.author})` : item.sourceName || item.author}
          </p>
        )}
        <p className="text-[11.5px] leading-snug text-[#3d3f4c] xl:text-[calc(var(--t)*11)] xl:leading-[calc(var(--t)*14.5)]">{metaLine(item, c)}</p>
        <h3 className="mt-1.5 line-clamp-3 text-[15px] leading-[1.2] font-normal text-[#111] xl:mt-[calc(var(--d)*6)] xl:text-[calc(var(--t)*14.5)] xl:leading-[calc(var(--t)*17)]" title={item.title}>
          {item.title}
        </h3>
        {item.subtitle && <p className="mt-1 truncate text-[12px] text-[#3d3f4c] xl:mt-[calc(var(--d)*4)] xl:text-[calc(var(--t)*11.5)]">{item.subtitle}</p>}
        {statsLine(item, c) && <p className="mt-1 text-[11px] text-[#3d3f4c] xl:mt-[calc(var(--d)*4)] xl:text-[calc(var(--t)*10.5)]">{statsLine(item, c)}</p>}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5 xl:pt-[calc(var(--d)*12)]">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={open}
            aria-label={`${label}: ${item.title}`}
            className="inline-flex h-[26px] items-center gap-1 rounded-md bg-[#012a52] px-2 text-[11px] font-normal whitespace-nowrap text-white transition hover:bg-[#0b3c70] xl:h-[calc(var(--d)*19)] xl:gap-[calc(var(--d)*4)] xl:rounded-[calc(var(--d)*4)] xl:px-[calc(var(--d)*7)] xl:text-[calc(var(--t)*10.5)]"
          >
            {label}
            <ArrowRightIcon className="size-2.5 xl:size-[calc(var(--d)*10)]" />
          </a>
          <span className="flex items-center gap-1.5">
            <LikeButton item={item} className="!text-[10.5px] xl:!text-[calc(var(--t)*10.5)]" />
            <ShareButton itemId={item.id} url={item.url} title={item.title} label={c.shareLabel} copiedText={c.copiedText} className="size-[26px] xl:size-[calc(var(--d)*18)]" />
          </span>
        </div>
      </div>
    </article>
  );
}
