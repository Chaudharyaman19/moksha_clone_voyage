import type { Metadata } from "next";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import BusinessMediaPage from "@/components/page-features/business-media/BusinessMediaPage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Moksha Sewa in Business Media | Business Media Coverage",
  description: "Explore how business and startup publications covered Moksha Sewa.",
  alternates: {
    canonical: `${SITE_URL}/business-media`,
  },
};

// Its reports come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function BusinessMediaRoutePage() {
  const feed = await getMediaFeed();
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/business-media", "Business Media")} id="schema-breadcrumb" />
      <Topbar />
      <Navbar />
      <main className="pt-[112px]">
        <BusinessMediaPage initialFeed={feed} />
      </main>
      <Footer />
    </div>
  );
}
