import type { Metadata } from "next";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import OnlineNewsPage from "@/components/page-features/online-news/OnlineNewsPage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Moksha Sewa in the News | Digital News Coverage",
  description: "Read national and regional online news reports on Moksha Sewa's free, dignified last rites for the needy and unclaimed.",
  alternates: {
    canonical: `${SITE_URL}/online-news`,
  },
};

// Its reports come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function OnlineNewsRoutePage() {
  const feed = await getMediaFeed();
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/online-news", "Online News")} id="schema-breadcrumb" />
      <Topbar />
      <Navbar />
      <main className="pt-[112px]">
        <OnlineNewsPage initialFeed={feed} />
      </main>
      <Footer />
    </div>
  );
}
