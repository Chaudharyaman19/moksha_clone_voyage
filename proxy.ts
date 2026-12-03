import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

let warnedBackendDown = false;

interface RedirectRule {
  source: string;
  destination: string;
  permanent: boolean;
  isActive: boolean;
}

export async function proxy(request: NextRequest) {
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

  try {
    // Note: In a high-traffic production environment, this fetch should ideally hit a Redis cache
    // or use a much more efficient lookup strategy instead of fetching all redirects on every request.
    const res = await fetch(`${API_URL}/redirects`, {
      next: { revalidate: 60 }, // Cache for 60 seconds
      signal: AbortSignal.timeout(3000), // a slow / stopped backend must not hold up the page
    });

    if (res.ok) {
      warnedBackendDown = false;
      const data = await res.json();
      const redirects: RedirectRule[] = data.data || [];

      const matchedRedirect = redirects.find(r => r.isActive && r.source === url.pathname);

      if (matchedRedirect) {
        const destination = new URL(matchedRedirect.destination, url.origin);
        if (destination.origin === url.origin && destination.pathname !== url.pathname) {
          return NextResponse.redirect(destination, matchedRedirect.permanent ? 308 : 307);
        }
      }
    }
  } catch (error) {
    // Backend unreachable (e.g. not started locally): carry on without redirects. Said once, as one line,
    // instead of a stack trace on every page request.
    if (!warnedBackendDown) {
      warnedBackendDown = true;
      const reason = (error as { cause?: { code?: string } })?.cause?.code || (error as Error)?.name || "unknown error";
      console.warn(`[proxy] Redirect rules not loaded: backend at ${API_URL} is not reachable (${reason}). Pages still work.`);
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
