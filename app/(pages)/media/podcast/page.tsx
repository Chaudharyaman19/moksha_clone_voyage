import type { Metadata } from "next";
import MediaPodcastPage from "@/components/page-features/media/MediaPodcastPage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Podcasts & Radio | Media Centre | Moksha Sewa",
  description: "Listen to podcasts and radio features about Moksha Sewa's free, dignified last rites for the needy and unclaimed.",
  alternates: {
    canonical: "/media/podcast",
  },
};

// Its episodes come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function Page() {
  const feed = await getMediaFeed();
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media/podcast", "Podcasts & Radio")} id="schema-breadcrumb" />
      <MediaPodcastPage initialFeed={feed} />
    </div>
  );
}
