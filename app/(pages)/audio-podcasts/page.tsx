import type { Metadata } from "next";
import AudioPodcasts from "@/components/page-features/audio-podcasts/AudioPodcasts";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Audio & Podcasts | Moksha Sewa",
  description:
    "Listen to audio coverage and conversations about advance funeral planning, along with related video bulletins and media articles on Moksha Sewa.",
  alternates: { canonical: "/audio-podcasts" },
};

export default function AudioPodcastsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("/audio-podcasts", "Audio & Podcasts")} id="schema-breadcrumb" />
      <AudioPodcasts />
    </>
  );
}
