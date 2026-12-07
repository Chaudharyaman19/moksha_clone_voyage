"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatDate, type MediaItem } from "@/lib/mediaFeed.core";
import { texts, usePageSection } from "./cms";
import { MEDIA_SOCIAL_PAGE, NEWS, POSTS } from "./content";
import { ArrowRightIcon, ArrowUpRightIcon, PlatformMark } from "./icons";
import { ShareButton } from "./ShareButton";
import { LikeButton } from "./LikeButton";

// "Related News Reports": the news items of Admin → Media Feed, two to a row, the latest seven first.
// "View All Digital News" opens Pages & CMS → Related News Reports → its link; with no link it shows the rest here.

const FIRST = 7;

export function NewsReports({ items }: { items: MediaItem[] }) {
  const saved = usePageSection<object>(MEDIA_SOCIAL_PAGE, "news");
  const savedPosts = usePageSection<object>(MEDIA_SOCIAL_PAGE, "posts");
  const [all, setAll] = useState(false);
  const c = texts(saved, NEWS);
  const share = texts(savedPosts, POSTS);
  if (saved === null || items.length === 0) return null;

  const visible = all ? items : items.slice(0, FIRST);
  const href = c.viewAllHref.trim();
  const showButton = Boolean(c.viewAllLabel) && (href ? true : !all && items.length > FIRST);
  const buttonClass =
    "flex h-12 w-full items-center justify-center gap-3 rounded-lg border-[1.5px] border-[#0b1a3c] bg-white text-[16px] font-normal text-[#111] transition hover:bg-[#f3f4fa] xl:h-[calc(var(--d)*42)] xl:gap-[calc(var(--d)*12)] xl:rounded-[calc(var(--d)*8)] xl:text-[calc(var(--t)*16.5)]";

  return (
    <section aria-labelledby="news-title" className="pt-12 xl:pt-[calc(var(--d)*38)]">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 xl:mx-auto xl:w-[calc(var(--d)*934)] xl:max-w-none xl:px-0">
        <h2 id="news-title" className="text-[26px] leading-[1.2] font-normal text-[#111] [font-size-adjust:none] sm:text-[30px] xl:pl-[calc(var(--d)*4)] xl:text-[calc(var(--t)*30.5)] xl:leading-[calc(var(--t)*36)]">
          {c.title}
        </h2>
        {c.subtitle && <p className="mt-1 text-[16px] leading-snug text-[#5f6170] xl:mt-[calc(var(--d)*3)] xl:pl-[calc(var(--d)*4)] xl:text-[calc(var(--t)*17)]">{c.subtitle}</p>}

        <ul className="mt-6 grid gap-2.5 md:grid-cols-2 xl:mt-[calc(var(--d)*22)] xl:gap-x-[calc(var(--d)*12)] xl:gap-y-[calc(var(--d)*11)]">
          {visible.map((item) => (
            <li key={item.id}>
              <article className="flex h-full gap-4 rounded-[10px] border border-[#d4d7e6] bg-white p-2.5 xl:gap-[calc(var(--d)*21)] xl:rounded-[calc(var(--d)*10)] xl:p-[calc(var(--d)*10)]">
                <a href={item.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="relative block aspect-[1.31/1] w-[38%] max-w-[170px] shrink-0 self-start overflow-hidden rounded-[7px] bg-[#002854] xl:w-[calc(var(--d)*138)] xl:max-w-none xl:rounded-[calc(var(--d)*7)]">
                  {item.image ? (
                    <Image src={item.image} alt={item.imageAlt || item.title} fill sizes="(min-width: 1280px) 14vw, (min-width: 768px) 18vw, 38vw" className="object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center text-white/90">
                      <PlatformMark platform="news" className="size-2/5" />
                    </span>
                  )}
                </a>
                <div className="flex min-w-0 flex-1 flex-col py-0.5 xl:py-[calc(var(--d)*1)]">
                  <p className="truncate text-[13.5px] leading-snug xl:text-[calc(var(--t)*14)]">
                    {item.sourceName && <span className="font-normal text-[#a8761c]">{item.sourceName}</span>}
                    {item.sourceName && <span aria-hidden className="mx-1.5 text-[#3d3f4c]">·</span>}
                    <span className="text-[#2c2e3a]">{formatDate(item.publishedAt)}</span>
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-[17px] leading-[1.22] font-normal text-[#111] xl:mt-[calc(var(--d)*3)] xl:text-[calc(var(--t)*18)] xl:leading-[calc(var(--t)*21)]" title={item.title}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {item.title}
                    </a>
                  </h3>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2.5 xl:pt-[calc(var(--d)*8)]">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${c.readLabel}: ${item.title}`}
                      className="inline-flex items-center gap-1 text-[12px] font-normal text-[#111] underline decoration-[#111]/60 underline-offset-[3px] hover:decoration-[#111] xl:gap-[calc(var(--d)*5)] xl:text-[calc(var(--t)*12)]"
                    >
                      {c.readLabel}
                      <ArrowUpRightIcon className="size-3 xl:size-[calc(var(--d)*11)]" />
                    </a>
                    <span className="flex items-center gap-2">
                      <LikeButton item={item} className="!text-[10.5px] xl:!text-[calc(var(--t)*10.5)]" />
                      <ShareButton itemId={item.id} url={item.url} title={item.title} label={share.shareLabel} copiedText={share.copiedText} className="size-[26px] xl:size-[calc(var(--d)*18)]" />
                    </span>
                  </div>
                </div>
              </article>
            </li>
          ))}
          {showButton && (
            <li className="flex items-center md:px-3 xl:px-[calc(var(--d)*17)]">
              {href ? (
                <Link href={href} className={buttonClass}>
                  {c.viewAllLabel}
                  <ArrowRightIcon className="size-4 xl:size-[calc(var(--d)*16)]" />
                </Link>
              ) : (
                <button type="button" onClick={() => setAll(true)} className={buttonClass}>
                  {c.viewAllLabel}
                  <ArrowRightIcon className="size-4 xl:size-[calc(var(--d)*16)]" />
                </button>
              )}
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
