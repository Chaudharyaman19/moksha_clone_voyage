export interface MediaStatCard {
  id: string;
  count: string;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface FeaturedReportItem {
  id: string;
  outlet: string;
  category: string;
  title: string;
  summary: string;
  date?: string;
  language: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  actionType: "video" | "article";
  sourceNote: string;
}

export interface CoverageCardItem {
  id: string;
  outlet: string;
  title: string;
  language: string;
  date: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  summary: string;
  actionType: "video" | "article";
  hasBakedPlayIcon?: boolean;
}

export interface RadioFeature {
  statusLabel: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  note: string;
  metadata: { label: string; value: string }[];
}

export interface PodcastEpisode {
  showName: string;
  title: string;
  description: string;
  date: string;
  hosts: string;
  languages: string;
  startTimestamp: string;
  segmentNote: string;
  image: string;
  imageAlt: string;
}

export interface SocialPostItem {
  id: string;
  kind: "video" | "post";
  badge: string;
  duration?: string;
  title: string;
  author: string;
  platform: "Reddit" | "Website Reel" | "YouTube" | "X";
  date: string;
  metrics: string[];
  ctaLabel: string;
  image: string;
  imageAlt: string;
  externalHref: string;
}

export interface MediaFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEDIA_IMAGES = {
  heroInterview: "/media/hero-interview.webp",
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
  enquiriesHero: "/media/enquiries-hero.webp",
  podcastBriefHero: "/media/podcast-brief-hero.webp",
  podcastEpRbi: "/media/podcast-ep-rbi.webp",
  podcastEpBharatgen: "/media/podcast-ep-bharatgen.webp",
  podcastEpPhonepe: "/media/podcast-ep-phonepe.webp",
} as const;

export const GLANCE_STATS: MediaStatCard[] = [
  {
    id: "source-links",
    count: "63",
    label: "Source Links",
    description: "News reports, broadcasts and public posts",
    image: MEDIA_IMAGES.glance1,
    imageAlt: "Reporter holding broadcast microphone in front of camera",
  },
  {
    id: "languages",
    count: "7",
    label: "Languages",
    description: "English and regional languages",
    image: MEDIA_IMAGES.glance2,
    imageAlt: "Print newspapers in English and regional languages",
  },
  {
    id: "initiatives",
    count: "2",
    label: "Initiatives",
    description: "Moksha Sewa and Moksha Voyage",
    image: MEDIA_IMAGES.glance3,
    imageAlt: "Moksha Sewa and Moksha Voyage volunteers assisting a family",
  },
];

export const FEATURED_MAIN_VIDEO: FeaturedReportItem = {
  id: "good-news-today",
  outlet: "GOOD NEWS TODAY",
  category: "TV BULLETIN · 28 NOV 2026",
  title: "Moksha Voyage on News Path",
  summary: "A segment from the day's news bulletin.",
  date: "28 Nov 2026",
  language: "Hindi",
  ctaLabel: "Watch Bulletin",
  image: MEDIA_IMAGES.featuredTv,
  imageAlt: "Good News Today broadcast studio camera and stage",
  actionType: "video",
  sourceNote:
    "Television news bulletin feature highlighting Moksha Voyage's structured funeral pre-planning and compassionate family support services.",
};

export const FEATURED_SIDE_REPORTS: FeaturedReportItem[] = [
  {
    id: "ndtv-india",
    outlet: "NDTV INDIA",
    category: "DIGITAL REPORT",
    title: "Moksha Voyage at IITF 2026",
    summary:
      "Digital news coverage of Moksha Voyage's awareness pavilion at the India International Trade Fair 2026.",
    date: "Nov 2026",
    language: "Hindi & English",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.featuredNdtv,
    imageAlt: "Moksha Voyage pavilion at IITF 2026 exhibition hall",
    actionType: "article",
    sourceNote: "Featured digital news report on Moksha Voyage showcase at Pragati Maidan.",
  },
  {
    id: "amar-ujala",
    outlet: "AMAR UJALA",
    category: "NEWSPAPER COVERAGE",
    title: "Moksha Sewa at the Health & Wellness Expo",
    summary:
      "Print and regional coverage documenting Moksha Sewa's humanitarian mission and Health & Wellness Expo outreach.",
    date: "Nov 2026",
    language: "Hindi",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.featuredAmar,
    imageAlt: "Presentation stage at Health & Wellness Expo",
    actionType: "article",
    sourceNote: "Newspaper coverage detailing Moksha Sewa's community awareness desk.",
  },
];

export const TV_VIDEO_ITEMS: CoverageCardItem[] = [
  {
    id: "times-now-navbharat",
    outlet: "Times Now Navbharat",
    title: "Ground report on funeral pre-planning",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv1,
    imageAlt: "Times Now Navbharat field reporter with microphone",
    summary:
      "On-ground television report speaking with visitors and coordinators about structured funeral pre-planning and transparent ritual support.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "kanak-news-digital",
    outlet: "Kanak News Digital",
    title: "Odia report on advance planning",
    language: "Odia",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv2,
    imageAlt: "Kanak News Digital cameraman filming report",
    summary:
      "Regional Odia broadcast introducing families to dignified advance arrangements and 24x7 practical coordination during bereavement.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "otv-news-english",
    outlet: "OTV News English",
    title: "Advance funeral planning",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv3,
    imageAlt: "OTV News English studio camera report",
    summary:
      "English bulletin report examining how organised funeral assistance and pre-planning ease emotional and logistical stress for families.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "news18-bangla",
    outlet: "News18 Bangla",
    title: "Related report in Bangla",
    language: "Bengali",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv4,
    imageAlt: "News18 Bangla studio control desk broadcast",
    summary:
      "Bengali television story exploring public response to end-of-life planning initiatives and humanitarian last-rites sewa.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "good-news-today-clip",
    outlet: "Good News Today",
    title: "Moksha Voyage on News Path",
    language: "Hindi",
    date: "28 Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.featuredTv,
    imageAlt: "Good News Today News Path feature",
    summary: "Dedicated News Path segment profiling Moksha Voyage and Moksha Sewa community outreach.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "sansad-community-brief",
    outlet: "Bharat Samachar",
    title: "Dignified last rites & volunteer drive",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv1,
    imageAlt: "Field broadcast report on community volunteers",
    summary: "Regional television feature spotlighting volunteer teams supporting families and unclaimed last rites in Delhi NCR.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "zee-regional-update",
    outlet: "Zee Regional News",
    title: "IITF visitor interaction feature",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv2,
    imageAlt: "Exhibition visitor coverage",
    summary: "Short broadcast snippet highlighting conversations with visitors at the Moksha Voyage pavilion.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
  {
    id: "abp-digital-clip",
    outlet: "ABP Live Video",
    title: "Support services for bereaved families",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Watch Report",
    image: MEDIA_IMAGES.tv4,
    imageAlt: "Broadcast anchor control desk video feature",
    summary: "Video feature on how ambulance transport, ritual guidance and documentation are coordinated together.",
    actionType: "video",
    hasBakedPlayIcon: true,
  },
];

export const DIGITAL_NEWS_ITEMS: CoverageCardItem[] = [
  {
    id: "aaj-tak",
    outlet: "Aaj Tak",
    title: "Advance funeral arrangements",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.digital1,
    imageAlt: "Hand holding smartphone reading Aaj Tak digital report",
    summary: "Digital Hindi feature covering how families can plan funeral rituals, transport and documentation calmly in advance.",
    actionType: "article",
  },
  {
    id: "india-today",
    outlet: "India Today",
    title: "A new approach to funeral planning",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.digital2,
    imageAlt: "Laptop showing India Today feature story",
    summary: "Online feature story exploring India's emerging shift toward empathetic, structured end-of-life planning with Moksha Voyage.",
    actionType: "article",
  },
  {
    id: "csr-journal",
    outlet: "The CSR Journal",
    title: "Moksha Voyage at the trade fair",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.digital3,
    imageAlt: "Exhibition stalls at India International Trade Fair",
    summary: "Coverage of Moksha Voyage and Namo Gange initiatives engaging citizens on dignity in every final journey at IITF.",
    actionType: "article",
  },
  {
    id: "news80-hindi",
    outlet: "News80 Hindi",
    title: "Moksha Sewa at IITF",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.digital4,
    imageAlt: "Moksha Sewa volunteers assisting citizen at IITF",
    summary: "Digital article highlighting Moksha Sewa's humanitarian assistance for unclaimed cases and economically vulnerable families.",
    actionType: "article",
  },
  {
    id: "ndtv-digital-extra",
    outlet: "NDTV India",
    title: "Moksha Voyage at IITF 2026",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.featuredNdtv,
    imageAlt: "NDTV India IITF coverage",
    summary: "Comprehensive digital report on pre-planning services and public interest at the annual trade fair.",
    actionType: "article",
  },
  {
    id: "zeenews-digital",
    outlet: "Zee News Hindi",
    title: "Structured assistance in times of grief",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.digital1,
    imageAlt: "Digital news reading view",
    summary: "Report detailing 24x7 helpline support, priest arrangements and transparent coordination.",
    actionType: "article",
  },
];

export const NEWSPAPER_ITEMS: CoverageCardItem[] = [
  {
    id: "dainik-jagran",
    outlet: "Dainik Jagran",
    title: "Moksha Voyage at the trade fair",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.news1,
    imageAlt: "Folded Dainik Jagran newspaper on wooden table",
    summary: "Print coverage from Dainik Jagran highlighting visitors stopping by the Moksha Voyage pavilion at the trade fair.",
    actionType: "article",
  },
  {
    id: "hindustan-times",
    outlet: "Hindustan Times",
    title: "Planning funeral arrangements in advance",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.news2,
    imageAlt: "Stacked Hindustan Times newspapers with reading glasses",
    summary: "Feature discussing why urban Indian families and NRIs are looking at pre-planned dignified farewell services.",
    actionType: "article",
  },
  {
    id: "times-of-india",
    outlet: "The Times of India",
    title: "Advance planning and funeral support",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.news3,
    imageAlt: "Morning newspaper open next to cup of tea",
    summary: "Print report examining practical coordination challenges families face and how structured services bridge the gap.",
    actionType: "article",
  },
  {
    id: "free-press-journal",
    outlet: "Free Press Journal",
    title: "Public reaction to advance arrangements",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.news4,
    imageAlt: "Newspapers stacked under warm desk lamp",
    summary: "Print story capturing honest reactions from expo attendees regarding open conversations around end-of-life readiness.",
    actionType: "article",
  },
  {
    id: "amar-ujala-print",
    outlet: "Amar Ujala",
    title: "Moksha Sewa at the Health & Wellness Expo",
    language: "Hindi",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.featuredAmar,
    imageAlt: "Amar Ujala Health & Wellness Expo report",
    summary: "Coverage of Moksha Sewa volunteers extending dignity and practical care to grieving and underserved families.",
    actionType: "article",
  },
];

export const BUSINESS_MEDIA_ITEMS: CoverageCardItem[] = [
  {
    id: "economic-times",
    outlet: "The Economic Times",
    title: "The business of advance funeral planning",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.biz1,
    imageAlt: "Business professionals reviewing planning folder",
    summary: "Feature analysing organised end-of-life planning in India and how Moksha Voyage standardises logistics, documentation and rituals.",
    actionType: "article",
  },
  {
    id: "mint",
    outlet: "Mint",
    title: "A Delhi start-up offers advance planning",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.biz2,
    imageAlt: "Founder reviewing planning notes on board",
    summary: "Mint business story profiling Delhi-NCR-based Namo Gange Wellness and Moksha Voyage's dignified care model.",
    actionType: "article",
  },
  {
    id: "business-today",
    outlet: "Business Today",
    title: "Planning from cremation through Shradh",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.biz3,
    imageAlt: "Desk calendar, notes and pen on bright wooden table",
    summary: "Deep dive into end-to-end ritual orchestration from emergency ambulance transport to post-funeral Shradh guidance.",
    actionType: "article",
  },
  {
    id: "moneycontrol",
    outlet: "Moneycontrol",
    title: "A start-up's approach to funeral planning",
    language: "English",
    date: "Nov 2026",
    ctaLabel: "Read Report",
    image: MEDIA_IMAGES.biz4,
    imageAlt: "Team reviewing operational plans around table",
    summary: "Editorial feature on transparent packages, NRI repatriation support and social-impact partnerships with Moksha Sewa.",
    actionType: "article",
  },
];

export const RADIO_FEATURE: RadioFeature = {
  statusLabel: "BROADCAST NOT VERIFIED",
  title: "Radio Mirchi Q&A",
  description:
    "A Q&A was prepared for Radio Mirchi. The broadcast and recording have not been verified.",
  image: MEDIA_IMAGES.radioStudio,
  imageAlt: "Condenser broadcast microphone and mixing console in radio studio",
  note: "No verified recording link",
  metadata: [
    { label: "Station / Frequency", value: "Radio Mirchi / Not confirmed" },
    { label: "City / Edition", value: "Not confirmed" },
    { label: "Show / RJ", value: "Not confirmed" },
    { label: "Guest", value: "Not confirmed" },
    { label: "Air Date / Time", value: "Not confirmed" },
    { label: "Language / Duration", value: "Not confirmed" },
  ],
};

export const PODCAST_EPISODE: PodcastEpisode = {
  showName: "Product Growth AI · The 9:15 Brief",
  title: "Pre-booked funeral services emerge as a new business in India",
  description:
    "The brief explores advance funeral planning and how Moksha Voyage helps families arrange transport, priests and post-funeral rituals.",
  date: "29 November 2026",
  hosts: "Arjun & Meera",
  languages: "English & Hindi",
  startTimestamp: "6:19",
  segmentNote: "Moksha Voyage segment",
  image: MEDIA_IMAGES.podcastMic,
  imageAlt: "Podcast condenser microphone and black headphones on wooden table",
};

export const SOCIAL_POSTS: SocialPostItem[] = [
  {
    id: "reddit-moksha-sewa",
    kind: "post",
    badge: "Community · Field Update",
    title: "What is Moksha Sewa?",
    author: "Moksha Sewa (u/mokshasewa)",
    platform: "Reddit",
    date: "30 Nov 2026",
    metrics: ["Score +1", "Comments —"],
    ctaLabel: "View Post",
    image: MEDIA_IMAGES.social1,
    imageAlt: "Moksha Sewa Help Desk volunteers",
    externalHref: "/volunteer/register",
  },
  {
    id: "reel-advance-planning",
    kind: "video",
    badge: "Explainer · Reel",
    duration: "0:58",
    title: "Advance funeral planning in India",
    author: "Product Growth AI",
    platform: "Website Reel",
    date: "29 Nov 2026",
    metrics: ["Likes —", "Comments —"],
    ctaLabel: "Watch Reel",
    image: MEDIA_IMAGES.social2,
    imageAlt: "Advance funeral planning explainer reel",
    externalHref: "/mokshavediogallery",
  },
  {
    id: "yt-kanak-news",
    kind: "video",
    badge: "News · Video",
    title: "Funeral service packages in India",
    author: "Kanak News Digital",
    platform: "YouTube",
    date: "28 Nov 2026",
    metrics: ["3 Likes", "Comments —"],
    ctaLabel: "Watch on YouTube",
    image: MEDIA_IMAGES.social3,
    imageAlt: "Kanak News Digital camera report",
    externalHref: "/mokshavediogallery",
  },
  {
    id: "yt-times-now",
    kind: "video",
    badge: "News · Video",
    title: "Funeral pre-booking at IITF",
    author: "Times Now Navbharat",
    platform: "YouTube",
    date: "29 Nov 2026",
    metrics: ["3 Likes", "Comments —"],
    ctaLabel: "Watch on YouTube",
    image: MEDIA_IMAGES.social4,
    imageAlt: "Times Now Navbharat IITF ground report",
    externalHref: "/mokshavediogallery",
  },
  {
    id: "x-harsh-goenka",
    kind: "post",
    badge: "Opinion · Post",
    title: "A perspective on advance funeral planning",
    author: "Harsh Goenka (@hvgoenka)",
    platform: "X",
    date: "28 Nov 2026",
    metrics: ["260 Likes", "52 Replies", "27 Reposts"],
    ctaLabel: "View Post",
    image: MEDIA_IMAGES.social5,
    imageAlt: "Advance Funeral Planning notebook post",
    externalHref: "/blog",
  },
  {
    id: "x-beats-in-brief",
    kind: "post",
    badge: "How-to · Post",
    title: "Moksha Voyage's pre-planning services",
    author: "Beats in Brief (@beatsinbrief)",
    platform: "X",
    date: "28 Nov 2026",
    metrics: ["89 Likes", "2 Replies", "12 Reposts"],
    ctaLabel: "View Post",
    image: MEDIA_IMAGES.social6,
    imageAlt: "Pre-planning services calendar desk view",
    externalHref: "/services",
  },
  {
    id: "x-indian-tech-infra",
    kind: "post",
    badge: "Industry · Update",
    title: "A post on pre-planned funeral packages",
    author: "Indian Tech & Infra (@IndianTechGuide)",
    platform: "X",
    date: "26 Nov 2026",
    metrics: ["4,786 Likes", "195 Replies", "209 Reposts"],
    ctaLabel: "View Post",
    image: MEDIA_IMAGES.social7,
    imageAlt: "Funeral Planning & Care Services pavilion",
    externalHref: "/services",
  },
  {
    id: "yt-namo-gange",
    kind: "video",
    badge: "Official · Video",
    title: "A Final Goodbye with Dignity",
    author: "Namo Gange Trust",
    platform: "YouTube",
    date: "1 Apr 2026",
    metrics: ["13 Likes", "Comments —"],
    ctaLabel: "Watch on YouTube",
    image: MEDIA_IMAGES.social8,
    imageAlt: "Sacred river ghat at twilight with diya and flowers",
    externalHref: "/mokshavediogallery",
  },
];

export const MEDIA_FAQS: MediaFaqItem[] = [
  {
    id: "original-report",
    question: "Where can I find the original report or video?",
    answer:
      "Open the source link on the coverage card to read the report, watch the video or listen on the publisher's platform.",
  },
  {
    id: "submit-link",
    question: "How do I submit a coverage link?",
    answer:
      "Use the Send a Press Enquiry button above to share the publication name, article or broadcast link, publication date and contact details so our media desk can review and add it to the archive.",
  },
  {
    id: "report-error",
    question: "How do I report an error in a listing?",
    answer:
      "Click Send a Press Enquiry and mention the outlet name, headline and the specific correction needed (date, language, credit or status). Our editorial coordinator updates verified corrections promptly.",
  },
  {
    id: "link-not-open",
    question: "Why does an original source link no longer open?",
    answer:
      "Media outlets periodically reorganise regional archives, place stories behind paywalls or remove older temporary links. Where broadcast verification is pending, we mark the listing clearly in the archive.",
  },
  {
    id: "social-post-count",
    question: "Does a social post count as independent media coverage?",
    answer:
      "Public discussions and verified channel posts are grouped separately under Social Media & Reels with engagement snapshots, distinct from independent print, digital, TV and radio journalism.",
  },
  {
    id: "hindi-regional",
    question: "Can I find coverage in Hindi and other languages?",
    answer:
      "Yes. Our archive spans 7 languages including English, Hindi, Odia and Bengali across national bulletins, digital portals and regional newspapers.",
  },
  {
    id: "reuse-media",
    question: "Can I reuse a media clip or image?",
    answer:
      "Thumbnails and archived previews are illustrative; copyright of broadcasts, print articles and third-party photographs belongs to the respective publishers. Contact our Media Desk for official press kit materials.",
  },
  {
    id: "moksha-sewa-coverage",
    question: "How can I find coverage of Moksha Sewa?",
    answer:
      "Moksha Sewa stories — including volunteer drives, IITF outreach and humanitarian last-rites support — appear across Featured Coverage, Digital News, Newspapers and Social Media & Reels alongside Moksha Voyage reports.",
  },
];
