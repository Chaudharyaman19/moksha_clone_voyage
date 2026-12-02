import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Hero from "@/components/sections/hero/Hero";
import CompassionSection from "@/components/sections/CompassionSection/CompassionSection";
import OurSewa from "@/components/sections/OurSewa/HowHelp";
import Howwehelp from "@/components/sections/Who We Help/WhoWeHelp";
import PracticalSewaSupport from "@/components/sections/PracticalSewaSupport/PracticalSewaSupport";
import FamilyNeed from "@/components/sections/FamilyNeed/FamilyNeed";
import OurHumanitarianCommitment from "@/components/sections/OurHumanitarianCommitment/OurHumanitarianCommitment";
import WhyFamiliesTrust from "@/components/sections/WhyFamiliesTrust/WhyFamiliesTrust";
import Serving from "@/components/sections/Serving/Serving";
import HowItWorks from "@/components/sections/HowItWorks/HowItWorks";
import HowSewaWorks from "@/components/sections/HowSewaWorks/HowSewaWorks";
import SacredJourney from "@/components/sections/SacredJourney/SacredJourney";
import VoicesOfGratitude from "@/components/sections/VoicesOfGratitude/VoicesOfGratitude";
import GlimpseOfJourney from "@/components/sections/GlimpseOfJourney/GlimpseOfJourney";
import SpiritualBlessings from "@/components/sections/SpiritualBlessings/SpiritualBlessings";
import Footer from "@/components/layout/Footer/FooterNew";
import FAQ from "@/components/sections/FAQ/FAQ";
import LocationCityPills from "@/components/seo/LocationCityPills";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, createPageMetadata, getPageSchemaMarkup } from "@/lib/seo";
import SewaStories from "@/components/sections/SewaStories/SewaStories";
import WhyYourSupportMatters from "@/components/sections/WhyYourSupportMatters/WhyYourSupportMatters";
import JoinTheMission from "@/components/sections/JoinTheMission/JoinTheMission";
import OneFinalActOfHumanity from "@/components/sections/OneFinalActOfHumanity/OneFinalActOfHumanity";
import YourSupportInAction from "@/components/sections/YourSupportInAction/YourSupportInAction";
import TrustTransparency from "@/components/sections/TrustTransparency/TrustTransparency";
import { getWebsiteSections } from "@/lib/websiteSettingsApi";
import { WebsiteContentProvider, WebsiteSection } from "@/components/website/WebsiteContentContext";
import { createDynamicMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  return createDynamicMetadata("/", "landing");
}

export default async function Page() {
  const [websiteSections, customSchema] = await Promise.all([
    getWebsiteSections(),
    getPageSchemaMarkup("/", "landing").catch(() => null),
  ]);

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd("/")} id="schema-breadcrumb" />
      {customSchema && <JsonLd data={customSchema} id="schema-custom" />}
      <WebsiteContentProvider sections={websiteSections}>
        <WebsiteSection name="topbar"><Topbar /></WebsiteSection>
        <WebsiteSection name="navbar"><Navbar /></WebsiteSection>
        <main data-no-inset className="landing-typo">
        {/* topbar (44px) + navbar (69px) are fixed, so push the hero below them instead of letting it slide underneath */}
        <div aria-hidden="true" className="h-[113px] bg-[#fbf5ea]" />
        <WebsiteSection name="hero"><Hero /></WebsiteSection>

        <WebsiteSection name="who-we-help"><Howwehelp /></WebsiteSection>
        <WebsiteSection name="practical-support"><PracticalSewaSupport /></WebsiteSection>
        <WebsiteSection name="family-need"><FamilyNeed /></WebsiteSection>
        {/* <OurSewa /> */}


        {/* Namo Gange Section */}
        {/* <AboutNamoGange /> */}
        {/* 
     
        {/* <DonateVolunteerHighlight /> */}

   

        <WebsiteSection name="how-sewa-works"><HowSewaWorks /></WebsiteSection>
        <WebsiteSection name="compassion"><CompassionSection /></WebsiteSection>
        <WebsiteSection name="humanitarian-commitment"><OurHumanitarianCommitment /></WebsiteSection>
        <WebsiteSection name="sewa-stories"><SewaStories /></WebsiteSection>

        <WebsiteSection name="support-matters"><WhyYourSupportMatters /></WebsiteSection>

        <WebsiteSection name="join-mission"><JoinTheMission /></WebsiteSection>
        <WebsiteSection name="support-in-action"><YourSupportInAction /></WebsiteSection>
        <WebsiteSection name="trust-transparency"><TrustTransparency /></WebsiteSection>

        {/* <Serving /> */}
        {/* <HowItWorks /> */}

        {/* <SacredJourney /> */}
        {/* <WhyFamiliesTrust /> */}
        {/* <VoicesOfGratitude /> */}
        <WebsiteSection name="spiritual-blessings"><SpiritualBlessings /></WebsiteSection>
        <WebsiteSection name="journey-glimpse"><GlimpseOfJourney /></WebsiteSection>
        <WebsiteSection name="final-act"><OneFinalActOfHumanity /></WebsiteSection>
        <WebsiteSection name="faq"><FAQ /></WebsiteSection>
        <LocationCityPills category="Home" />
        </main>
        <WebsiteSection name="footer"><Footer /></WebsiteSection>
      </WebsiteContentProvider>
    </div>
  );
}
