import type { Metadata } from "next";
import MediaPage from "@/components/page-features/media/MediaPage";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Press & Media | Moksha in the Media | Moksha Sewa",
  description:
    "Read, watch and listen to press coverage, television bulletins, newspapers, business media, podcasts and social posts about Moksha Voyage and Moksha Sewa.",
  alternates: {
    canonical: "/media",
  },
};

export default function Page() {
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/media", "Media")} id="schema-breadcrumb" />
      <MediaPage />
    </div>
  );
}
