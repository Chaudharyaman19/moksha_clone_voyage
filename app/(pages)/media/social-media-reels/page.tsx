import type { ComponentProps, CSSProperties } from "react";
import Footer from "@/components/layout/Footer/FooterNew";
import Navbar from "@/components/layout/navbar/Navbar";
import Topbar from "@/components/layout/topbar/Topbar";
import JsonLd from "@/components/seo/JsonLd";
import { WebsiteContentProvider } from "@/components/website/WebsiteContentContext";
import { MediaBackLink } from "@/components/page-features/media-social/BackLink";
import { MediaSocialHero } from "@/components/page-features/media-social/Hero";
import { MediaFeedSections } from "@/components/page-features/media-social/MediaFeedSections";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd, createDynamicMetadata, getPageSchemaMarkup } from "@/lib/seo";
import { getPageSections } from "@/lib/websiteSettingsApi";

// Media → "Social Media & Reels" (the View All of /media's Social section). Words and photo: Admin → Pages & CMS →
// Social Media & Reels. Posts, videos and news: Admin → Media Feed, found by themselves; only what an admin approves shows.

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PATH = "/media/social-media-reels";

export async function generateMetadata() {
  return createDynamicMetadata(PATH, "mediaSocial");
}

export default async function MediaSocialReelsPage() {
  const [sections, customSchema, feed] = await Promise.all([
    getPageSections("mediaSocial"),
    getPageSchemaMarkup(PATH, "mediaSocial").catch(() => null),
    getMediaFeed(),
  ]);

  return (
    <WebsiteContentProvider sections={sections as ComponentProps<typeof WebsiteContentProvider>["sections"]} page="mediaSocial">
      <JsonLd data={breadcrumbJsonLd(PATH, "Social Media & Reels")} id="schema-breadcrumb" />
      {customSchema && <JsonLd data={customSchema} id="schema-custom" />}
      <Topbar />
      <Navbar />
      {/* "d" = 1/1024 of the page width (up to 1600px): the design's pixel, used from laptop width up */}
      <main data-stage data-no-accent className="relative isolate overflow-x-clip bg-white pt-[112px]" style={{ "--d": "calc(min(100vw, 1600px) / 1024)", "--t": "max(1px, calc(var(--d) * 0.7))" } as CSSProperties}>
        <MediaSocialHero />
        <MediaFeedSections initial={feed} />
        <MediaBackLink />
      </main>
      <Footer />
    </WebsiteContentProvider>
  );
}
