import { cache } from "react";
import { mergeLandingSections, type LandingSectionContent } from "./landingContent";
import { mergeAboutSections, type AboutSectionContent } from "./aboutContent";
import { notFound } from "next/navigation";
import {
  mergeServicesSections,
  mergeAmbulanceSections,
  mergePanditSections,
  mergeFuneralSections,
  mergeFuneralDecorationSections,
  mergePrayerHallSections,
  mergeSpecialServiceSections,
  mergeCallingRelativesSections,
  mergeHarsevanSections,
  mergeUnclaimedBodySections,
  mergeVolunteerSections,
  mergePartnershipSections,
  mergeCSRSections,
  mergeRequestHelpSections,
  mergeDonationSections,
  mergeContactSections,
  mergeTrackSections,
  mergePrivacySections,
  mergeTermsSections,
  mergeRefundSections,
  mergeConductSections,
  type ExtraSectionContent,
} from "./extraPagesContent";

function getServerApiUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl;
  }
  return process.env.NODE_ENV === "production"
    ? "https://api.mokshasewa.org/api/v1"
    : "http://localhost:5003/api/v1";
}

const API_BASE_URL = getServerApiUrl();

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

interface SettingsResponse {
  advancedSeo?: {
    globalHeadCode?: string;
    globalBodyCode?: string;
    defaultOgImage?: string;
    googleSearchConsoleVerification?: string;
    robotsTxt?: string;
    ga4MeasurementId?: string;
    gtmContainerId?: string;
  };
  notFoundPage?: { enabled?: boolean; seo?: any; sections?: any[] };
  landingPage?: { enabled?: boolean; seo?: any; sections?: LandingSectionContent[] };
  aboutPage?: { enabled?: boolean; seo?: any; sections?: AboutSectionContent[] };
  servicesPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  ambulancePage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  panditPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  funeralPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  funeralDecorationPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  prayerHallPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  specialServicePage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  callingRelativesPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  harsevanPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  unclaimedBodyPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  volunteerPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  partnershipPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  csrPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  requestHelpPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  donationPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  contactPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  trackPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  privacyPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  termsPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  refundPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  conductPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  careersPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  careersSubmitResumePage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  careersApplicationFormPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  careersReviewSubmitPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  careersUploadCvPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  disclaimerPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  mokshaGalleryPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  mokshaVideoGalleryPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  blogPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
  mediaSocialPage?: { enabled?: boolean; seo?: any; sections?: ExtraSectionContent[] };
}

export type WebsitePageKey =
  | "landing"
  | "about"
  | "services"
  | "ambulance"
  | "pandit"
  | "funeral"
  | "funeralDecoration"
  | "prayerHall"
  | "specialService"
  | "callingRelatives"
  | "harsevan"
  | "unclaimed-body"
  | "volunteer"
  | "partnership"
  | "csr"
  | "request-help"
  | "donation"
  | "contact"
  | "track"
  | "privacy-policy"
  | "terms"
  | "refund-policy"
  | "code-of-conduct"
  | "careers"
  | "disclaimer"
  | "mokshaGallery"
  | "mokshaVideoGallery"
  | "blog"
  | "mediaSocial";

export function getMergedWebsiteSections(page: WebsitePageKey, settings?: SettingsResponse) {
  let pageSections;

  switch (page) {
    case "about":
      pageSections = mergeAboutSections(settings?.aboutPage?.sections);
      break;
    case "services":
      pageSections = mergeServicesSections(settings?.servicesPage?.sections);
      break;
    case "ambulance":
      pageSections = mergeAmbulanceSections(settings?.ambulancePage?.sections);
      break;
    case "pandit":
      pageSections = mergePanditSections(settings?.panditPage?.sections);
      break;
    case "funeral":
      pageSections = mergeFuneralSections(settings?.funeralPage?.sections);
      break;
    case "funeralDecoration":
      pageSections = mergeFuneralDecorationSections(settings?.funeralDecorationPage?.sections);
      break;
    case "prayerHall":
      pageSections = mergePrayerHallSections(settings?.prayerHallPage?.sections);
      break;
    case "specialService":
      pageSections = mergeSpecialServiceSections(settings?.specialServicePage?.sections);
      break;
    case "callingRelatives":
      pageSections = mergeCallingRelativesSections(settings?.callingRelativesPage?.sections);
      break;
    case "harsevan":
      pageSections = mergeHarsevanSections(settings?.harsevanPage?.sections);
      break;
    case "unclaimed-body":
      pageSections = mergeUnclaimedBodySections(settings?.unclaimedBodyPage?.sections);
      break;
    case "volunteer":
      pageSections = mergeVolunteerSections(settings?.volunteerPage?.sections);
      break;
    case "partnership":
      pageSections = mergePartnershipSections(settings?.partnershipPage?.sections);
      break;
    case "csr":
      pageSections = mergeCSRSections(settings?.csrPage?.sections);
      break;
    case "request-help":
      pageSections = mergeRequestHelpSections(settings?.requestHelpPage?.sections);
      break;
    case "donation":
      pageSections = mergeDonationSections(settings?.donationPage?.sections);
      break;
    case "contact":
      pageSections = mergeContactSections(settings?.contactPage?.sections);
      break;
    case "track":
      pageSections = mergeTrackSections(settings?.trackPage?.sections);
      break;
    case "privacy-policy":
      pageSections = mergePrivacySections(settings?.privacyPage?.sections);
      break;
    case "terms":
      pageSections = mergeTermsSections(settings?.termsPage?.sections);
      break;
    case "refund-policy":
      pageSections = mergeRefundSections(settings?.refundPage?.sections);
      break;
    case "code-of-conduct":
      pageSections = mergeConductSections(settings?.conductPage?.sections);
      break;
    case "mokshaGallery":
      pageSections = (settings?.mokshaGalleryPage?.sections as ExtraSectionContent[] | undefined) ?? [];
      break;
    case "mokshaVideoGallery":
      pageSections = (settings?.mokshaVideoGalleryPage?.sections as ExtraSectionContent[] | undefined) ?? [];
      break;
    case "blog":
      pageSections = (settings?.blogPage?.sections as ExtraSectionContent[] | undefined) ?? [];
      break;
    case "mediaSocial":
      pageSections = (settings?.mediaSocialPage?.sections as ExtraSectionContent[] | undefined) ?? [];
      break;
    case "landing":
    default: {
      const landingSections = mergeLandingSections(settings?.landingPage?.sections);
      const contactLocations = mergeContactSections(settings?.contactPage?.sections).find((s) => s.key === "contact-locations");
      return contactLocations ? [...landingSections, contactLocations] : landingSections;
    }
  }

  // Inject global sections (like footer, topbar and main footer office locations) so they are available on all pages
  const landingSections = mergeLandingSections(settings?.landingPage?.sections);
  const contactLocations = mergeContactSections(settings?.contactPage?.sections).find((s) => s.key === "contact-locations");
  const globalSections = [
    ...landingSections.filter((s) => s.key === "footer" || s.key === "topbar" || s.key === "navbar"),
    ...(contactLocations ? [contactLocations] : []),
  ];
  
  return [...pageSections, ...globalSections];
}

let settingsMemoryCache: { data: SettingsResponse | undefined; expires: number } | null = null;
let inFlightSettingsPromise: Promise<SettingsResponse | undefined> | null = null;
const SETTINGS_CACHE_TTL_MS = process.env.NODE_ENV === "production" ? 10_000 : 0;

export const getWebsiteSettings = cache(async (): Promise<SettingsResponse | undefined> => {
  const now = Date.now();
  if (settingsMemoryCache && settingsMemoryCache.expires > now) {
    return settingsMemoryCache.data;
  }
  if (inFlightSettingsPromise) {
    return inFlightSettingsPromise;
  }

  inFlightSettingsPromise = (async () => {
    try {
      let response: Response | null = null;
      try {
        const fetchPromise = fetch(`${API_BASE_URL}/settings`, { cache: "no-store" });
        const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000));
        response = (await Promise.race([fetchPromise, timeoutPromise])) as Response | null;
      } catch {
        response = null;
      }

      if (response && response.ok) {
        const body = (await response.json()) as ApiEnvelope<SettingsResponse>;
        settingsMemoryCache = { data: body.data, expires: Date.now() + SETTINGS_CACHE_TTL_MS };
        return body.data;
      }

      if (settingsMemoryCache) return settingsMemoryCache.data;
      return undefined;
    } catch {
      return settingsMemoryCache ? settingsMemoryCache.data : undefined;
    } finally {
      inFlightSettingsPromise = null;
    }
  })();

  return inFlightSettingsPromise;
});

type MenuItemJson = { label?: string; path?: string; type?: string; openInNewTab?: boolean; order?: number; children?: MenuItemJson[] };
export type SiteMenuItem = { label: string; path: string; type?: string; openInNewTab?: boolean; children?: SiteMenuItem[] };

let headerMenuCache: { data: SiteMenuItem[] | null; expires: number } | null = null;

function toMenuItems(items: MenuItemJson[] | undefined): SiteMenuItem[] {
  return (items ?? [])
    .filter((it) => it && it.label?.trim() && it.path?.trim())
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((it) => ({
      label: it.label!.trim(),
      path: it.path!.trim(),
      type: it.type,
      openInNewTab: Boolean(it.openInNewTab),
      children: toMenuItems(it.children),
    }));
}

/**
 * The active "Header" menu from admin → Navigation Menus, for the site Navbar.
 * null when the API is down or has no such menu: the Navbar then keeps its built-in links.
 */
export const getHeaderMenu = cache(async (): Promise<SiteMenuItem[] | null> => {
  const now = Date.now();
  if (headerMenuCache && headerMenuCache.expires > now) return headerMenuCache.data;
  try {
    const res = (await Promise.race([
      fetch(`${API_BASE_URL}/navigation-menus/location/Header`, { cache: "no-store" }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
    ])) as Response | null;
    if (!res) return headerMenuCache?.data ?? null;
    if (!res.ok) {
      headerMenuCache = { data: null, expires: Date.now() + SETTINGS_CACHE_TTL_MS };
      return null;
    }
    const body = (await res.json()) as ApiEnvelope<{ items?: MenuItemJson[] }>;
    const items = toMenuItems(body.data?.items);
    const data = items.length ? items : null;
    headerMenuCache = { data, expires: Date.now() + SETTINGS_CACHE_TTL_MS };
    return data;
  } catch {
    return headerMenuCache?.data ?? null;
  }
});

export function isSettingsPageDisabled(
  settings: SettingsResponse | undefined,
  configKey: keyof SettingsResponse,
): boolean {
  const pageConfig = settings?.[configKey] as { enabled?: boolean } | undefined;
  return Boolean(pageConfig && pageConfig.enabled === false);
}

export function isPageDisabled(page: WebsitePageKey, settings?: SettingsResponse): boolean {
  if (!settings) return false;
  
  const pageKeyMap: Record<WebsitePageKey, keyof SettingsResponse> = {
    "landing": "landingPage",
    "about": "aboutPage",
    "services": "servicesPage",
    "ambulance": "ambulancePage",
    "pandit": "panditPage",
    "funeral": "funeralPage",
    "funeralDecoration": "funeralDecorationPage",
    "prayerHall": "prayerHallPage",
    "specialService": "specialServicePage",
    "callingRelatives": "callingRelativesPage",
    "harsevan": "harsevanPage",
    "unclaimed-body": "unclaimedBodyPage",
    "volunteer": "volunteerPage",
    "partnership": "partnershipPage",
    "csr": "csrPage",
    "request-help": "requestHelpPage",
    "donation": "donationPage",
    "contact": "contactPage",
    "track": "trackPage",
    "privacy-policy": "privacyPage",
    "terms": "termsPage",
    "refund-policy": "refundPage",
    "code-of-conduct": "conductPage",
    "careers": "careersPage",
    "disclaimer": "disclaimerPage",
    "mokshaGallery": "mokshaGalleryPage",
    "mokshaVideoGallery": "mokshaVideoGalleryPage",
    "blog": "blogPage",
    "mediaSocial": "mediaSocialPage",
  };

  const key = pageKeyMap[page];
  return isSettingsPageDisabled(settings, key);
}

export async function getPageSections(page: WebsitePageKey) {
  const settings = await getWebsiteSettings();
  if (isPageDisabled(page, settings)) {
    notFound();
  }
  return getMergedWebsiteSections(page, settings);
}

export async function getWebsiteSections(): Promise<LandingSectionContent[]> {
  return getPageSections("landing") as Promise<LandingSectionContent[]>;
}

export async function getAboutSections(): Promise<AboutSectionContent[]> {
  return getPageSections("about") as Promise<AboutSectionContent[]>;
}
