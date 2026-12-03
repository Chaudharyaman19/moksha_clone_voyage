"use client";

import Image from "next/image";
import { mediaUrl, texts, usePageSection } from "./cms";
import { HERO, MEDIA_SOCIAL_PAGE } from "./content";
import { ArrowDownIcon } from "./icons";

// The navy hero: words on the left, the photo on the right fading into the navy. Pages & CMS → Social Media & Reels
// → Hero. Laptop and up: the design's sizes in "d" (1/1024 of the screen width, set by the page).

export function MediaSocialHero() {
  const saved = usePageSection<{ image?: string }>(MEDIA_SOCIAL_PAGE, "hero");
  if (saved === null) return null;
  const c = texts(saved, HERO);
  const photo = mediaUrl(saved?.image?.trim() || HERO.image);
  const scroll = c.buttonHref.startsWith("#");

  return (
    <section className="relative isolate overflow-hidden bg-[#002854] text-white">
      {/* phone: the photo behind the words, under a navy wash; laptop: the right ~57%, fading into the navy */}
      <div className="absolute inset-0 -z-10 xl:left-[calc(var(--d)*440)]">
        <Image src={photo} alt={c.imageAlt} fill priority quality={90} sizes="(min-width: 1280px) 57vw, 100vw" className="object-cover object-[62%_center]" />
        <div aria-hidden className="absolute inset-0 bg-[#002854]/80 xl:bg-transparent xl:bg-[linear-gradient(90deg,#002854_0%,rgb(0_40_84/0.85)_10%,rgb(0_40_84/0.35)_24%,transparent_38%)]" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 sm:px-8 justify-center py-12 sm:py-14 xl:h-[calc(var(--d)*263)] xl:max-w-none xl:px-0 xl:py-0 xl:pl-[calc(var(--d)*72)]">
        <p className="text-[14px] leading-none font-normal tracking-[0.02em] text-[#f5c62e] uppercase xl:text-[calc(var(--d)*17)]">{c.eyebrow}</p>
        <h1 className="mt-3 text-[32px] leading-[1.15] font-normal [font-size-adjust:none] sm:text-[38px] xl:mt-[calc(var(--d)*12)] xl:text-[calc(var(--d)*36)] xl:leading-[calc(var(--d)*42)]">
          {c.title}
        </h1>
        <p className="mt-3 max-w-[460px] text-[16px] leading-[1.35] text-white xl:mt-[calc(var(--d)*10)] xl:max-w-[calc(var(--d)*392)] xl:text-[calc(var(--d)*17)] xl:leading-[calc(var(--d)*21.5)]">
          {c.description}
        </p>
        {c.buttonLabel && (
          <a
            href={c.buttonHref || "#posts"}
            onClick={(e) => {
              if (!scroll) return;
              const target = document.querySelector(c.buttonHref);
              if (!target) return;
              e.preventDefault();
              target.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="mt-6 inline-flex h-11 w-fit items-center gap-3 rounded-md bg-[linear-gradient(180deg,#ffc955,#f4bd4c)] px-6 text-[16px] font-normal text-[#0b1a3c] shadow-[0_8px_18px_-10px_rgb(244_189_76/0.9)] transition hover:brightness-105 xl:mt-[calc(var(--d)*14)] xl:h-[calc(var(--d)*37)] xl:gap-[calc(var(--d)*12)] xl:rounded-[calc(var(--d)*6)] xl:px-[calc(var(--d)*23)] xl:text-[calc(var(--d)*17)]"
          >
            {c.buttonLabel}
            {scroll ? <ArrowDownIcon className="size-4 xl:size-[calc(var(--d)*15)]" /> : null}
          </a>
        )}
      </div>
    </section>
  );
}
