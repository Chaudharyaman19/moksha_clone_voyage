import type { Metadata } from "next";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import OnlineNewsPage from "@/components/page-features/online-news/OnlineNewsPage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Moksha Voyage in the News | Digital News Coverage",
  description:
    "Read national and regional news reports on Moksha Voyage and Moksha Sewa.",
  alternates: {
    canonical: `${SITE_URL}/online-news`,
  },
};

export default function OnlineNewsRoutePage() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/online-news", "Online News")} id="schema-breadcrumb" />
      <Topbar />
      <Navbar />
      <main className="pt-[112px]">
        <OnlineNewsPage />
      </main>
      <Footer />
    </div>
  );
}
