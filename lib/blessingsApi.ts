/**
 * Home page "Blessings from Spiritual Leaders": the Published blessings from Admin > Spiritual Blessings
 * (backend GET /blessings), read on the server for each request.
 *
 * What the section then shows (see SpiritualBlessings.tsx):
 *  - null                          API not reachable            -> the built-in blessing (fallback)
 *  - { items: [], savedCount: 0 }  nothing set up in admin yet  -> the built-in blessing (fallback)
 *  - { items: [], savedCount > 0 } all hidden by the admin      -> section hidden
 *  - { items: [...] }              published blessings          -> those, in admin order
 */
export interface Blessing {
  _id: string;
  leaderName: string;
  leaderTitle?: string;
  bio?: string;
  photo?: string;
  photoAlt?: string;
  videoUrl?: string;
  videoLabel?: string;
  duration?: string;
  blessingLabel?: string;
  blessingMessage: string;
  services?: string[];
  moreLabel?: string;
  moreHref?: string;
}

export interface PublishedBlessings {
  items: Blessing[];
  /** How many blessings are saved in admin in all (Published + Draft). */
  savedCount: number;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "https://api.mokshasewa.org/api/v1" : "http://localhost:5003/api/v1");

const TIMEOUT_MS = 4000;

const isBlessing = (value: unknown): value is Blessing =>
  !!value &&
  typeof value === "object" &&
  typeof (value as Blessing)._id === "string" &&
  typeof (value as Blessing).leaderName === "string" &&
  typeof (value as Blessing).blessingMessage === "string";

// Same short memory cache as the site settings (lib/websiteSettingsApi.ts): the home page no longer waits for this
// API call on every visit, and admin changes still show within about 10 seconds.
const BLESSINGS_TTL_MS = process.env.NODE_ENV === "production" ? 10_000 : 0;
let blessingsCache: { data: PublishedBlessings | null; expires: number } | null = null;
let blessingsInFlight: Promise<PublishedBlessings | null> | null = null;

export async function getPublishedBlessings(): Promise<PublishedBlessings | null> {
  if (blessingsCache && blessingsCache.expires > Date.now()) return blessingsCache.data;
  if (blessingsInFlight) return blessingsInFlight;
  blessingsInFlight = fetchPublishedBlessings()
    .then((data) => {
      // A failed call keeps the last good list instead of emptying the section
      if (data || !blessingsCache) blessingsCache = { data, expires: Date.now() + BLESSINGS_TTL_MS };
      return data ?? blessingsCache.data;
    })
    .finally(() => {
      blessingsInFlight = null;
    });
  return blessingsInFlight;
}

async function fetchPublishedBlessings(): Promise<PublishedBlessings | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/blessings`, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { success?: boolean; data?: unknown };
    if (!body?.success || !body.data || typeof body.data !== "object") return null;
    const data = body.data as { items?: unknown; savedCount?: unknown };
    if (!Array.isArray(data.items)) return null;
    const items = data.items.filter(isBlessing);
    const savedCount = typeof data.savedCount === "number" ? data.savedCount : items.length;
    return { items, savedCount };
  } catch {
    return null;
  }
}
