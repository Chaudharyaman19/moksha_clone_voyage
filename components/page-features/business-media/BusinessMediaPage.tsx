"use client";

import NewsReportsPage, { type NewsReportsCopy } from "@/components/page-features/media/NewsReportsPage";
import type { MediaFeed } from "@/lib/mediaFeed.core";

// /business-media (View All of /media → Business Media): the Business Media reports approved in Admin → Media Feed.

const COPY: NewsReportsCopy = {
  section: "business",
  path: "/business-media",
  anchor: "business-reports",
  heroImage: "/images/business-media/hero-banner.webp?v=3",
  heroAlt: "Business newspapers and a laptop",
  eyebrow: "BUSINESS MEDIA COVERAGE",
  titleLines: ["Moksha Sewa in", "Business Media"],
  intro: "Explore how business and startup publications covered Moksha Sewa.",
  heroButton: "Browse Business Reports",
  heading: "Business Media Reports",
  subheading: "Coverage from business and startup publishers.",
  noun: "business media reports",
  aspect: "aspect-[16/10]",
};

export default function BusinessMediaPage({ initialFeed }: { initialFeed: MediaFeed }) {
  return <NewsReportsPage initialFeed={initialFeed} copy={COPY} />;
}
