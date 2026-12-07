"use client";

import NewsReportsPage, { type NewsReportsCopy } from "@/components/page-features/media/NewsReportsPage";
import type { MediaFeed } from "@/lib/mediaFeed.core";

// /online-news (View All of /media → Digital News): the Digital News reports approved in Admin → Media Feed.

const COPY: NewsReportsCopy = {
  section: "digital",
  path: "/online-news",
  anchor: "online-news-reports",
  heroImage: "/images/online-news/hero-banner.webp",
  heroAlt: "News reports on a laptop and a tablet",
  eyebrow: "DIGITAL NEWS COVERAGE",
  titleLines: ["Moksha Sewa", "in the News"],
  intro: "Read national and regional online news reports on Moksha Sewa.",
  heroButton: "Browse News Reports",
  heading: "Online News Reports",
  subheading: "Reports from national and regional publishers.",
  noun: "online news reports",
  aspect: "aspect-[640/260]",
};

export default function OnlineNewsPage({ initialFeed }: { initialFeed: MediaFeed }) {
  return <NewsReportsPage initialFeed={initialFeed} copy={COPY} />;
}
