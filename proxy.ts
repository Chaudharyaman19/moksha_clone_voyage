import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

let warnedBackendDown = false;

interface RedirectRule {
  source: string;
  destination: string;
  permanent: boolean;
  isActive: boolean;
}

/* ---------------------------------------------------------------------------------------------
 * Images from public/: served as the small WebP copy made by scripts/optimize-images.mjs.
 * The page keeps the original URL (/footer/x.png?w=64 from next/image, or a plain /assets/y.png
 * from an <img> / CSS background); here it is answered with public/_img/…/<width>.webp — the
 * closest copy at least as wide as asked for, or the full-size copy when no width is given.
 * Images without a copy, and browsers without WebP, get the original file as before.
 * ------------------------------------------------------------------------------------------- */
type ImageEntry = { widths: number[] };
let imageManifest: Record<string, ImageEntry> | null = null;

function imagesWithCopies(): Record<string, ImageEntry> {
  if (imageManifest) return imageManifest;
  try {
    const file = join(process.cwd(), "public", "_img", "manifest.json");
    imageManifest = (JSON.parse(readFileSync(file, "utf8")) as { images?: Record<string, ImageEntry> }).images ?? {};
  } catch {
    imageManifest = {}; // no copies made yet: everything is served as before
  }
  return imageManifest;
}

const RASTER_IMAGE = /\.(png|jpe?g|webp)$/i;

function optimizedImage(request: NextRequest): NextResponse | null {
  const { pathname, searchParams } = request.nextUrl;
  if (!RASTER_IMAGE.test(pathname) || pathname.startsWith("/_img/") || pathname.startsWith("/_next/")) return null;
  if (!(request.headers.get("accept") || "").includes("image/webp")) return null;

  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const entry = imagesWithCopies()[path];
  if (!entry?.widths?.length) return null;

  const asked = Number(searchParams.get("w"));
  const largest = entry.widths[entry.widths.length - 1];
  const width = asked > 0 ? entry.widths.find((w) => w >= asked) ?? largest : largest;

  const target = new URL(request.url);
  target.pathname = "/_img" + path.split("/").map(encodeURIComponent).join("/") + `.${width}.webp`;
  target.search = "";
  const res = NextResponse.rewrite(target);
  res.headers.set("Vary", "Accept");
  return res;
}

/* ---------------------------------------------------------------------------------------------
 * Redirect rules from admin: kept in memory for a minute. Every page open and every click used to
 * wait for a fresh call to the backend (~0.6 s) before the page could start. Now the rules in
 * memory are used at once, and refreshed in the background when older than a minute — admin
 * changes still apply within about a minute, as before.
 * ------------------------------------------------------------------------------------------- */
const REDIRECTS_TTL_MS = 60_000;
let redirectsCache: { rules: RedirectRule[]; fetchedAt: number } | null = null;
let redirectsInFlight: Promise<RedirectRule[]> | null = null;

function loadRedirects(): Promise<RedirectRule[]> {
  if (redirectsInFlight) return redirectsInFlight;
  redirectsInFlight = (async () => {
    try {
      const res = await fetch(`${API_URL}/redirects`, {
        cache: "no-store",
        signal: AbortSignal.timeout(3000), // a slow / stopped backend must not hold up the page
      });
      if (!res.ok) {
        // Keep the rules we have (or none) and ask again in a minute, not on every request
        redirectsCache = { rules: redirectsCache?.rules ?? [], fetchedAt: Date.now() };
        return redirectsCache.rules;
      }
      warnedBackendDown = false;
      const data = await res.json();
      const rules: RedirectRule[] = data.data || [];
      redirectsCache = { rules, fetchedAt: Date.now() };
      return rules;
    } catch (error) {
      // Backend unreachable (e.g. not started locally): carry on without redirects. Said once, as one line,
      // instead of a stack trace on every page request.
      if (!warnedBackendDown) {
        warnedBackendDown = true;
        const reason = (error as { cause?: { code?: string } })?.cause?.code || (error as Error)?.name || "unknown error";
        console.warn(`[proxy] Redirect rules not loaded: backend at ${API_URL} is not reachable (${reason}). Pages still work.`);
      }
      // Try again on a later request rather than on every one
      if (redirectsCache) redirectsCache.fetchedAt = Date.now();
      else redirectsCache = { rules: [], fetchedAt: Date.now() };
      return redirectsCache.rules;
    } finally {
      redirectsInFlight = null;
    }
  })();
  return redirectsInFlight;
}

async function currentRedirects(event: NextFetchEvent): Promise<RedirectRule[]> {
  if (!redirectsCache) return loadRedirects(); // first request after a start: wait once
  if (Date.now() - redirectsCache.fetchedAt > REDIRECTS_TTL_MS) event.waitUntil(loadRedirects());
  return redirectsCache.rules;
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const image = optimizedImage(request);
  if (image) return image;

  const url = request.nextUrl.clone();

  // Skip proxy for static assets, API routes, Next.js internal paths
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/assets') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const redirects = await currentRedirects(event);
  const matchedRedirect = redirects.find(r => r.isActive && r.source === url.pathname);
  if (matchedRedirect) {
    const destination = new URL(matchedRedirect.destination, url.origin);
    if (destination.origin === url.origin && destination.pathname !== url.pathname) {
      return NextResponse.redirect(destination, matchedRedirect.permanent ? 308 : 307);
    }
  }

  // Handle WWW to Non-WWW standardisation
  const host = request.headers.get('host') || '';
  const CANONICAL_HOST = "mokshasewa.org";

  if (host && host !== CANONICAL_HOST && host.replace(/^www\./, "") === CANONICAL_HOST) {
    url.host = CANONICAL_HOST;
    url.protocol = "https:";
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}
