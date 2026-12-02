import VolunteerLanding from "@/components/page-features/volunteer/sewa/VolunteerLanding";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, createDynamicMetadata, getPageSchemaMarkup } from "@/lib/seo";
import { getPageSections } from "@/lib/websiteSettingsApi";
import { WebsiteContentProvider } from "@/components/website/WebsiteContentContext";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Every "Volunteer" link on the site (navbar, home page, footer, admin-managed links) points here,
// so this route is the volunteer landing page. The registration form lives at /volunteer/apply.
export async function generateMetadata() {
  return createDynamicMetadata("/volunteer/register", "volunteer");
}

async function page() {
  const [sections, customSchema] = await Promise.all([
    getPageSections("volunteer"),
    getPageSchemaMarkup("/volunteer/register", "volunteer").catch(() => null),
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/volunteer/register")} id="schema-breadcrumb" />
      {customSchema && <JsonLd data={customSchema} id="schema-custom" />}
      <WebsiteContentProvider page="volunteer" sections={sections}>
        <VolunteerLanding />
      </WebsiteContentProvider>
    </div>
  );
}

export default page;
