import type { Metadata } from "next";
import TvVideoCoveragePage from "@/components/page-features/media/TvVideoCoveragePage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "TV & Video Coverage | Moksha Media",
  description:
    "Watch television bulletins and online video reports on Moksha Voyage and funeral pre-planning, and explore official videos and galleries.",
  alternates: {
    canonical: "/media/tv-video",
  },
};

export default function Page() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media/tv-video", "TV & Video Coverage")} id="schema-breadcrumb" />
      <TvVideoCoveragePage />
    </div>
  );
}

