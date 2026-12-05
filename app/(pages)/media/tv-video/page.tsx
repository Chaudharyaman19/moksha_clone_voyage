import type { Metadata } from "next";
import TvVideoCoveragePage from "@/components/page-features/media/TvVideoCoveragePage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "TV & Video Coverage | Media Centre | Moksha Sewa",
  description:
    "Watch television bulletins, online video reports and official videos on Moksha Sewa's free, dignified last rites for the needy and unclaimed.",
  alternates: {
    canonical: "/media/tv-video",
  },
};

// Its videos come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function Page() {
  const feed = await getMediaFeed();
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media/tv-video", "TV & Video Coverage")} id="schema-breadcrumb" />
      <TvVideoCoveragePage initialFeed={feed} />
    </div>
  );
}
