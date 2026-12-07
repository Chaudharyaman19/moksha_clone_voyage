import type { Metadata } from "next";
import MediaPage from "@/components/page-features/media/MediaPage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Press & Media | Moksha in the Media | Moksha Sewa",
  description:
    "Read, watch and listen to press coverage, television bulletins, newspapers, business media, podcasts and social posts about Moksha Voyage and Moksha Sewa.",
  alternates: {
    canonical: "/media",
  },
};

// The Social Media & Reels section shows what is approved in Admin → Media Feed, read on every visit
export const dynamic = "force-dynamic";

export default async function Page() {
  const feed = await getMediaFeed();
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media", "Media")} id="schema-breadcrumb" />
      <MediaPage initialFeed={feed} />
    </div>
  );
}
