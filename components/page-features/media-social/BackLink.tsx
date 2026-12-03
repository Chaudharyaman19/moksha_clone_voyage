"use client";

import Link from "next/link";
import { texts, usePageSection } from "./cms";
import { BACK, MEDIA_SOCIAL_PAGE } from "./content";
import { ArrowLeftIcon } from "./icons";

// The line and "← Back to Media Archive" at the bottom (Pages & CMS → Social Media & Reels → Back Link)

export function MediaBackLink() {
  const saved = usePageSection<object>(MEDIA_SOCIAL_PAGE, "back");
  const c = texts(saved, BACK);
  if (saved === null || !c.label || !c.href) return null;
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 pt-10 pb-12 xl:mx-auto xl:w-[calc(var(--d)*930)] xl:max-w-none xl:px-0 xl:pt-[calc(var(--d)*34)] xl:pb-[calc(var(--d)*34)]">
      <div className="border-t border-[#2c3566] pt-4 xl:pt-[calc(var(--d)*12)]">
        <Link href={c.href} className="inline-flex items-center gap-3 text-[15px] font-normal text-[#111] transition hover:gap-4 xl:gap-[calc(var(--d)*14)] xl:text-[calc(var(--t)*14.5)]">
          <ArrowLeftIcon className="size-5 xl:size-[calc(var(--d)*17)]" />
          {c.label}
        </Link>
      </div>
    </div>
  );
}
