// /media: its pictures and FAQs. Every report, video, post and count on the page comes from Admin → Media Feed
// (only what an admin approved): see MediaPage.tsx and lib/mediaFeed.core.ts.

export interface MediaFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEDIA_IMAGES = {
  heroInterview: "/media/hero-interview-vijay.webp",
  glance1: "/media/glance-1.webp",
  glance2: "/media/glance-2.webp",
  glance3: "/media/glance-3.webp",
  featuredTv: "/media/featured-tv.webp",
  featuredNdtv: "/media/featured-ndtv.webp",
  featuredAmar: "/media/featured-amar.webp",
  tv1: "/media/tv-1.webp",
  tv2: "/media/tv-2.webp",
  tv3: "/media/tv-3.webp",
  tv4: "/media/tv-4.webp",
  digital1: "/media/digital-1.webp",
  digital2: "/media/digital-2.webp",
  digital3: "/media/digital-3.webp",
  digital4: "/media/digital-4.webp",
  news1: "/media/news-1.webp",
  news2: "/media/news-2.webp",
  news3: "/media/news-3.webp",
  news4: "/media/news-4.webp",
  biz1: "/media/biz-1.webp",
  biz2: "/media/biz-2.webp",
  biz3: "/media/biz-3.webp",
  biz4: "/media/biz-4.webp",
  radioStudio: "/media/radio-studio.webp",
  podcastMic: "/media/podcast-mic.webp",
  social1: "/media/social-1.webp",
  social2: "/media/social-2.webp",
  social3: "/media/social-3.webp",
  social4: "/media/social-4.webp",
  social5: "/media/social-5.webp",
  social6: "/media/social-6.webp",
  social7: "/media/social-7.webp",
  social8: "/media/social-8.webp",
  mediaDeskWoman: "/media/media-desk-woman.webp",
  faqTablet: "/media/faq-tablet-newspapers.webp",
  enquiriesHero: "/media/enquiries-hero-4k.jpg",
  podcastBriefHero: "/media/podcast-brief-hero.webp",
  podcastEpRbi: "/media/podcast-ep-rbi.webp",
  podcastEpBharatgen: "/media/podcast-ep-bharatgen.webp",
  podcastEpPhonepe: "/media/podcast-ep-phonepe.webp",
} as const;

export const MEDIA_FAQS: MediaFaqItem[] = [
  {
    id: "original-report",
    question: "Where can I find the original report or video?",
    answer:
      "Open the coverage card to read the report, watch the video or listen on the publisher's own website or channel.",
  },
  {
    id: "submit-link",
    question: "How do I submit a coverage link?",
    answer:
      "Use the Send a Press Enquiry button above to share the publication name, the article or broadcast link and its date, so our media desk can review it and add it to this page.",
  },
  {
    id: "report-error",
    question: "How do I report an error in a listing?",
    answer:
      "Click Send a Press Enquiry and mention the outlet name, the headline and the correction needed (date, language or credit). Our media desk updates verified corrections.",
  },
  {
    id: "link-not-open",
    question: "Why does an original source link no longer open?",
    answer:
      "Media outlets sometimes move older stories, place them behind a paywall or take them down. Let us know through Send a Press Enquiry and we will update or remove the listing.",
  },
  {
    id: "social-post-count",
    question: "Does a social post count as independent media coverage?",
    answer:
      "No. Public posts, reels and discussions are listed separately under Social Media & Reels, apart from independent newspaper, digital, TV and radio reports.",
  },
  {
    id: "hindi-regional",
    question: "Can I find coverage in Hindi and other languages?",
    answer:
      "Yes. Reports are listed in the language they were published in, and each card shows it.",
  },
  {
    id: "reuse-media",
    question: "Can I reuse a media clip or image?",
    answer:
      "The copyright of broadcasts, articles and photographs belongs to their publishers. Contact our media desk for official Moksha Sewa photos and press materials.",
  },
  {
    id: "moksha-sewa-coverage",
    question: "How can I find coverage of Moksha Sewa?",
    answer:
      "Every report on this page is about Moksha Sewa: browse the sections above, or open each section's View All page for the full list.",
  },
];
