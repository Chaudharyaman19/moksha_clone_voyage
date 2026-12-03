export interface CoverageCardItem {
  id: string;
  badge: string;
  outlet: string;
  headline: string;
  ctaLabel: string;
  image: string;
  kind: "video" | "article";
  summary: string;
}

export const AUDIO_PODCASTS_HERO = {
  eyebrow: "AUDIO & PODCASTS",
  title: "Moksha Sewa in Audio",
  subtitle: "Listen to audio coverage and conversations\nabout advance funeral planning.",
  ctaLabel: "Explore Audio Coverage",
  ctaHref: "#featured-audio",
  image: "/images/audio-podcasts/hero-audio.jpg?v=2",
  imageAlt: "Moksha Sewa podcast studio microphone and headphones",
};

export const FEATURED_AUDIO_COVERAGE = {
  outlet: "Product Growth",
  date: "29 Nov 2026",
  title: "Audio Brief on Funeral Pre-Booking",
  language: "Hindi / English",
  description: "Hear the discussion about Moksha Sewa and advance planning.",
  duration: "06:19",
  segmentLabel: "Moksha Sewa segment",
  ctaLabel: "Listen on Product Growth",
  image: "/images/audio-podcasts/featured-audio.jpg?v=2",
  imageAlt: "Studio microphone and headphones for Audio Brief on Funeral Pre-Booking",
  summary:
    "An in-depth bilingual conversation exploring how Moksha Sewa supports dignified last rites, humanitarian care, and thoughtful advance funeral planning for families across India.",
};

export const RELATED_COVERAGE: CoverageCardItem[] = [
  {
    id: "good-news-today",
    badge: "TV bulletin",
    outlet: "Good News Today",
    headline: "Moksha Sewa on News Path",
    ctaLabel: "Watch Bulletin",
    image: "/images/audio-podcasts/gnt-bulletin.jpg?v=2",
    kind: "video",
    summary:
      "News Path television feature highlighting how Moksha Sewa supports families and unclaimed cases with dignified, end-to-end final rites assistance.",
  },
  {
    id: "product-growth-reel",
    badge: "Short video",
    outlet: "Product Growth",
    headline: "Advance funeral planning in India",
    ctaLabel: "Watch Reel",
    image: "/images/audio-podcasts/product-growth-reel.jpg?v=2",
    kind: "video",
    summary:
      "Short-form video spotlight explaining the shift toward thoughtful advance funeral planning for families across Indian cities.",
  },
  {
    id: "kanak-news-digital",
    badge: "Video report",
    outlet: "Kanak News Digital",
    headline: "Odia report on advance planning",
    ctaLabel: "Watch Report",
    image: "/images/audio-podcasts/kanak-news.jpg?v=2",
    kind: "video",
    summary:
      "Regional digital broadcast examining how pre-booking services and compassionate logistics reduce family stress during bereavement.",
  },
  {
    id: "ndtv-india",
    badge: "Article",
    outlet: "NDTV India",
    headline: "Moksha Sewa at the trade fair",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/ndtv-india.jpg?v=2",
    kind: "article",
    summary:
      "Coverage of Moksha Sewa's public showcase raising awareness about organised funeral assistance and transparent care services.",
  },
  {
    id: "aaj-tak",
    badge: "Article",
    outlet: "Aaj Tak",
    headline: "Advance funeral packages spark debate",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/aaj-tak.jpg?v=2",
    kind: "article",
    summary:
      "Editorial look at why families in metropolitan cities are discussing pre-planned farewell arrangements alongside traditional customs.",
  },
  {
    id: "india-today",
    badge: "Article",
    outlet: "India Today",
    headline: "Delhi startup offers advance funeral packages",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/india-today.jpg?v=2",
    kind: "article",
    summary:
      "Feature story detailing how end-to-end teams standardise pandit support, ambulance transport, cremation coordination, and post-cremation rituals.",
  },
  {
    id: "inc42",
    badge: "Article",
    outlet: "Inc42",
    headline: "The business of booking last rites",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/inc42.jpg?v=2",
    kind: "article",
    summary:
      "Ecosystem profile exploring compassionate service design, transparent planning, and 24x7 operational response in end-of-life care.",
  },
  {
    id: "mint",
    badge: "Article",
    outlet: "Mint",
    headline: "A Delhi startup helps people plan their funerals",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/mint.jpg?v=2",
    kind: "article",
    summary:
      "Business coverage examining advance documentation, regional coordination, and family-first last-rites support models.",
  },
  {
    id: "business-today",
    badge: "Article",
    outlet: "Business Today",
    headline: "From cremation to Shradh rituals",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/business-today.jpg?v=2",
    kind: "article",
    summary:
      "Comprehensive coverage of how every stage from antim sanskar to asthi visarjan and annual shradh is supported respectfully.",
  },
  {
    id: "ntv-telugu-business",
    badge: "Article",
    outlet: "NTV Telugu Business",
    headline: "The business of advance funeral bookings",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/ntv-telugu.jpg?v=2",
    kind: "article",
    summary:
      "Regional business report focusing on growing awareness around structured pre-booking and transparent final-journey assistance.",
  },
  {
    id: "the-economic-times",
    badge: "Article",
    outlet: "The Economic Times",
    headline: "Advance funeral planning makes headlines",
    ctaLabel: "Read Report",
    image: "/images/audio-podcasts/economic-times.jpg?v=2",
    kind: "article",
    summary:
      "National business press spotlight on how structured support helps families honour heritage and traditions without logistical burden.",
  },
];
