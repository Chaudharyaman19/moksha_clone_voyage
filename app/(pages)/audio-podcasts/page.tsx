import type { Metadata } from "next";
import AudioPodcasts from "@/components/page-features/audio-podcasts/AudioPodcasts";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Audio & Podcasts | Moksha Sewa",
  description:
    "Listen to podcasts, radio features and audio coverage of Moksha Sewa, with related videos and articles.",
  alternates: { canonical: "/audio-podcasts" },
};

// Its reports come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function AudioPodcastsPage() {
  const feed = await getMediaFeed();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("/audio-podcasts", "Audio & Podcasts")} id="schema-breadcrumb" />
      <AudioPodcasts initialFeed={feed} />
    </>
  );
}
