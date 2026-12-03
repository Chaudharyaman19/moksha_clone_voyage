import type { Metadata } from "next";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import NewspaperCoverage from "@/components/page-features/newspaper/NewspaperCoverage";
import JsonLd from "@/components/seo/JsonLd";
import { getMediaFeed } from "@/lib/mediaFeed.server";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Moksha in the Newspapers",
  description: "Read newspaper coverage of Moksha Sewa.",
};

// Its reports come from Admin → Media Feed (only what an admin approved), read on every visit
export const dynamic = "force-dynamic";

export default async function MokshaInTheNewspapersPage() {
  const feed = await getMediaFeed();
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A2240]">
      <JsonLd data={breadcrumbJsonLd("/moksha-in-the-newspapers")} id="schema-breadcrumb" />
      <Topbar />
      <Navbar />
      <NewspaperCoverage initialFeed={feed} />
      <Footer />
    </div>
  );
}
