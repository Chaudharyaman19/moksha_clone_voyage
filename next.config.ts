import type { NextConfig } from "next";

const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5003").origin;
// Dev me port badalne par bhi CSP block na ho — env origin + common dev ports.
const apiOrigins = Array.from(
  new Set([apiOrigin, "http://localhost:5000", "http://localhost:5001", "http://localhost:5003"])
).join(" ");
// Aarohi's voice call: a WebSocket to the API (ws:// / wss://) and an AudioWorklet loaded from a blob: URL
const wsOrigins = apiOrigins.split(" ").map((o) => o.replace(/^http/, "ws")).join(" ");
const isProd = process.env.NODE_ENV === "production";
const scriptSrcEval = isProd ? "" : " 'unsafe-eval'";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${scriptSrcEval} blob: https://checkout.razorpay.com https://*.razorpay.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: https: blob:",
  "media-src 'self' blob: data: https://res.cloudinary.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' ${apiOrigins} ${wsOrigins} blob: https://res.cloudinary.com https://*.razorpay.com https://api.postalpincode.in https://api.zippopotam.us https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com`,
  "frame-src https://www.youtube-nocookie.com https://www.instagram.com https://www.facebook.com https://*.razorpay.com https://checkout.razorpay.com https://maps.google.com https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  isProd ? "frame-ancestors 'self'" : "frame-ancestors *",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  ...(isProd ? [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] : []),
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=*, geolocation=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Without this, dev mode loads whole icon packs (react-icons/pi alone is ~1.3 MB) and bloats TBT.
  experimental: {
    // In-browser page cache: a page opened (or prefetched by components/common/IntentPrefetch) in the last 30 s opens
    // instantly on Back or a second click; prefetched pages are kept for 60 s instead of the default 5 minutes, so an
    // admin change still shows within a minute while browsing. A reload always fetches fresh.
    staleTimes: {
      dynamic: 30,
      static: 60,
    },
    optimizePackageImports: [
      "react-icons/bi",
      "react-icons/bs",
      "react-icons/fa",
      "react-icons/fa6",
      "react-icons/fi",
      "react-icons/gi",
      "react-icons/hi",
      "react-icons/io5",
      "react-icons/lu",
      "react-icons/md",
      "react-icons/pi",
      "react-icons/ri",
      "react-icons/tb",
      "lucide-react",
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Every other image / media file in public/ (footer, homelogo, media, …) was sent with max-age=0, so the browser
      // re-checked each one on every page. A day in the browser cache, then refreshed in the background. (The folders
      // below keep their year-long cache: the later rule wins.)
      {
        source: "/:path*.:ext(png|jpe?g|webp|avif|gif|svg|ico|mp4|webm|mp3)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/(assets|hero-images|images|gallary|newcarrierimage|separated-assets|woodrituals)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    qualities: [40, 50, 75, 90, 95, 100],
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
      },
      // Add Pexels
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/photos/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.mokshasewa.org",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
    ],
  },
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL
      ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, "")
      : "http://localhost:5000";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/our-services",
        destination: "/services",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
