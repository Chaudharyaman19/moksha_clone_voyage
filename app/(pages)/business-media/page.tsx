import type { Metadata } from "next";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import BusinessMediaPage from "@/components/page-features/business-media/BusinessMediaPage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Moksha Voyage in Business Media | Business Media Coverage",
  description:
    "Explore how business publications covered Moksha Voyage and advance funeral planning.",
  alternates: {
    canonical: `${SITE_URL}/business-media`,
  },
};

export default function BusinessMediaRoutePage() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/business-media", "Business Media")} id="schema-breadcrumb" />
      <Topbar />
      <Navbar />
      <main className="pt-[112px]">
        <BusinessMediaPage />
      </main>
      <Footer />
    </div>
  );
}
