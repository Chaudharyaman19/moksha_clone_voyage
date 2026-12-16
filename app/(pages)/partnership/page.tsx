import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import PartnershipPageSections from "@/components/page-features/partnership/PartnershipPageSections";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, createDynamicMetadata, getPageSchemaMarkup, webPageJsonLd } from "@/lib/seo";
import { getPageSections } from "@/lib/websiteSettingsApi";
import { WebsiteContentProvider } from "@/components/website/WebsiteContentContext";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  return createDynamicMetadata("/partnership", "partnership");
}

export default async function Page() {
  const [sections, customSchema] = await Promise.all([
    getPageSections("partnership"),
    getPageSchemaMarkup("/partnership", "partnership").catch(() => null),
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/partnership")} id="schema-breadcrumb" />
      {customSchema && <JsonLd data={customSchema} id="schema-custom" />}
      <Topbar />
      <Navbar />
      <WebsiteContentProvider page="partnership" sections={sections}>
        <main className="pt-[92px] max-md:pt-[113px]">
          <PartnershipPageSections />
        </main>
      </WebsiteContentProvider>
      <Footer />
    </div>
  );
}
