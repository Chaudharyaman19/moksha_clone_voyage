import type { Metadata } from "next";
import "./globals.css";
import "./services.css";
import "./mobile.css";
import Sideicon from "@/components/layout/Sideicon/Sideicon";
import SiteAnalyticsTracker from "@/components/analytics/SiteAnalyticsTracker";
import HeadingAccent from "@/components/layout/HeadingAccent";
import { ChatbotLauncher } from "@/components/chatbot/ChatbotLauncher";
import StoreProvider from "@/store/StoreProvider";
import { optimizeCloudinary } from "@/lib/cloudinary";
import JsonLd, { ServerJsonLd } from "@/components/seo/JsonLd";
import DynamicCanonical from "@/components/seo/DynamicCanonical";
import HeadCode from "@/components/seo/HeadCode";
import {
  DEFAULT_OG_CARD_IMAGE,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "Moksha Sewa - Humanitarian End-of-Life Support Mission",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Moksha Sewa by Namo Gange Trust provides dignified last rites, ambulance, priest, cremation support and essential assistance for verified needy cases in Delhi NCR.",
  keywords: [
    "Moksha Sewa",
    "Namo Gange Trust",
    "end-of-life support mission",
    "last rites assistance",
    "unclaimed case support",
    "Delhi NCR sewa",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Moksha Sewa - Humanitarian End-of-Life Support Mission",
    description:
      "Moksha Sewa by Namo Gange Trust provides dignified last rites, ambulance, priest, cremation support and essential assistance for verified needy cases in Delhi NCR.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: DEFAULT_OG_CARD_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} logo`,
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Moksha Sewa - Humanitarian End-of-Life Support Mission",
    description:
      "Moksha Sewa by Namo Gange Trust provides dignified last rites, ambulance, priest, cremation support and essential assistance for verified needy cases in Delhi NCR.",
    images: [DEFAULT_OG_CARD_IMAGE],
  },
  other: {
    "geo.region": "IN",
    "geo.placename": "Delhi NCR, India",
    "content-language": "en-IN",
  },
  icons: {
    icon: optimizeCloudinary(DEFAULT_OG_IMAGE, 96),
  },
};
import { getHeaderMenu, getMergedWebsiteSections, getWebsiteSettings } from "@/lib/websiteSettingsApi";
import { GlobalWebsiteProvider } from "@/components/website/WebsiteContentContext";
import { GLOBAL_SECTION_KEYS } from "@/lib/globalSections";
import SmoothScrolling from "@/components/common/SmoothScrolling";
import IntentPrefetch from "@/components/common/IntentPrefetch";
import Script from "next/script";
import { GlobalAudioProvider } from "@/contexts/GlobalAudioContext";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, headerMenu] = await Promise.all([getWebsiteSettings(), getHeaderMenu()]);
  // Footer / topbar / navbar content from the admin, shared with every page (also pages that
  // render the site chrome without their own WebsiteContentProvider, e.g. blog posts, careers, 404).
  const globalSections = getMergedWebsiteSections("landing", settings).filter((s) =>
    (GLOBAL_SECTION_KEYS as readonly string[]).includes(s.key)
  );
  const advancedSeo = settings?.advancedSeo;
  // The CMS field wins, but an env var lets Analytics run before advancedSeo is populated.
  const configuredGa4Id = (advancedSeo?.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || "").trim();
  const configuredGtmId = (advancedSeo?.gtmContainerId || process.env.NEXT_PUBLIC_GTM_CONTAINER_ID || "").trim();
  const ga4MeasurementId = /^G-[A-Z0-9]+$/i.test(configuredGa4Id) ? configuredGa4Id : undefined;
  const gtmContainerId = /^GTM-[A-Z0-9]+$/i.test(configuredGtmId) ? configuredGtmId : undefined;

  const topbarSection = settings?.landingPage?.sections?.find((s: { key?: string; audioUrl?: string }) => s.key === "topbar");
  const configuredAudioUrl = topbarSection?.audioUrl;

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager - in <head> */}
        {gtmContainerId && (
          <Script
            id="google-tag-manager"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmContainerId}');`,
            }}
          />
        )}
        {/* Google Analytics (gtag.js) - in <head> */}
        {ga4MeasurementId && (
          <>
            <Script
              id="google-analytics-src"
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4MeasurementId}`}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga4MeasurementId}', { send_page_view: true });`,
              }}
            />
          </>
        )}
        {/* Google Search Console Verification */}
        {advancedSeo?.googleSearchConsoleVerification && (
          <meta
            name="google-site-verification"
            content={advancedSeo.googleSearchConsoleVerification}
          />
        )}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <ServerJsonLd data={organizationJsonLd(settings)} id="schema-organization" />
        <ServerJsonLd data={websiteJsonLd(settings)} id="schema-website" />
      </head>
      <body suppressHydrationWarning>
        {advancedSeo?.globalHeadCode && <HeadCode code={advancedSeo.globalHeadCode} />}
        {/* Google Tag Manager (noscript) - immediately after opening <body> */}
        {gtmContainerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <Script
          id="iframe-click-prevention"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (window.self !== window.top) {
                  var style = document.createElement('style');
                  style.innerHTML = 'a, button, [role="button"], form { pointer-events: none !important; cursor: default !important; }';
                  (document.head || document.documentElement).appendChild(style);

                  window.addEventListener('click', function(e) {
                    var el = e.target;
                    while (el && el !== document.body) {
                      if (el.tagName === 'A' || el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') {
                        e.preventDefault();
                        e.stopPropagation();
                        e.stopImmediatePropagation();
                        return false;
                      }
                      el = el.parentElement;
                    }
                  }, true);
                }
              } catch (err) {}
            `,
          }}
        />
        <StoreProvider>
          <SiteAnalyticsTracker />
          <IntentPrefetch />
          <GlobalAudioProvider audioUrl={configuredAudioUrl}>
            <GlobalWebsiteProvider value={{ sections: globalSections, headerMenu }}>
              <DynamicCanonical />
              <Sideicon />
              <HeadingAccent />
              <ChatbotLauncher />
              <SmoothScrolling>
                {children}
              </SmoothScrolling>
            </GlobalWebsiteProvider>
          </GlobalAudioProvider>
        </StoreProvider>
        {advancedSeo?.globalBodyCode && (
          <div dangerouslySetInnerHTML={{ __html: advancedSeo.globalBodyCode }} />
        )}
      </body>
    </html>
  );
}
