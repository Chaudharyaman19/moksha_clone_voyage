import type { Metadata } from "next";
import MediaEnquiriesPage from "@/components/page-features/media/MediaEnquiriesPage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Press & Media Enquiries | Media Centre | Moksha Sewa",
  description:
    "Send interview requests, press material requests, fact-sheet questions or published coverage links to the Moksha Sewa media desk.",
  alternates: {
    canonical: "/media/enquiries",
  },
};

export default function Page() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media/enquiries", "Press & Media Enquiries")} id="schema-breadcrumb" />
      <MediaEnquiriesPage />
    </div>
  );
}
