import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import CSRPartnershipSections from "@/components/page-features/csr/CSRPartnershipSections";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, createDynamicMetadata, getPageSchemaMarkup, webPageJsonLd } from "@/lib/seo";
import { getPageSections } from "@/lib/websiteSettingsApi";
import { WebsiteContentProvider } from "@/components/website/WebsiteContentContext";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  return createDynamicMetadata("/csr", "csr");
}

export default async function Page() {
  const [sections, customSchema] = await Promise.all([
    getPageSections("csr"),
    getPageSchemaMarkup("/csr", "csr").catch(() => null),
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/csr")} id="schema-breadcrumb" />
      {customSchema && <JsonLd data={customSchema} id="schema-custom" />}
      <Topbar />
      <Navbar />
      <WebsiteContentProvider page="csr" sections={sections}>
        <main className="pt-[92px] max-md:pt-[113px]">
          <CSRPartnershipSections />
        </main>
      </WebsiteContentProvider>
      <Footer />
    </div>
  );
}
