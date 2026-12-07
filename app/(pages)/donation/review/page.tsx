import DonationReview from "@/components/page-features/donation/DonationReview";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { getPageSections } from "@/lib/websiteSettingsApi";
import { WebsiteContentProvider } from "@/components/website/WebsiteContentContext";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = createPageMetadata("/donation/review");

async function page() {
  const sections = await getPageSections("donation");
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/donation/review", "Review Your Donation")} />
      <WebsiteContentProvider page="donation" sections={sections}>
        <DonationReview />
      </WebsiteContentProvider>
    </div>
  );
}

export default page;
