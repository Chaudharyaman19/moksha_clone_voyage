import type { Metadata } from "next";
import MediaPodcastPage from "@/components/page-features/media/MediaPodcastPage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "The 9:15 Brief | Product Growth AI Podcast | Moksha Media",
  description:
    "Listen to The 9:15 Brief by Product Growth AI: Pre-booked funeral services emerge as a new business in India, featuring the Moksha Voyage segment at 06:19.",
  alternates: {
    canonical: "/media/podcast",
  },
};

export default function Page() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media/podcast", "The 9:15 Brief Audio News Brief")} id="schema-breadcrumb" />
      <MediaPodcastPage />
    </div>
  );
}
