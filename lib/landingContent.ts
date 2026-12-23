export interface LandingSectionItem {
  title?: string;
  label?: string;
  subtitle?: string;
  value?: string;
  description?: string;
  image?: string;
  href?: string;
  buttonLabel?: string;
  buttonHref?: string;
  features?: string[];
  icon?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  quaternaryImage?: string;
  orgName?: string;
  company?: string;
  pincode?: string;
  hours?: string;
  country?: string;
}

export interface ScheduledBannerItem {
  id?: string;
  enabled: boolean;
  title: string;
  subtitle?: string;
  description?: string;
  image: string;
  imageAlt?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  activeDays?: string[];
  buttonLabel?: string;
  buttonHref?: string;
  secondaryButtonLabel?: string;
  secondaryButtonHref?: string;
  /** true = also show the title, subtitle and buttons on the left. Default false = image only. */
  showContent?: boolean;
}

export interface LandingHeroSlide {
  title: string;
  headingHighlight?: string;
  description: string;
  descriptionHighlight?: string;
  image: string;
  alt: string;
  buttonLabel?: string;
  buttonHref?: string;
  secondaryButtonLabel?: string;
  secondaryButtonHref?: string;
  variant?: "default" | "family-support" | "journey-prayer" | "volunteer-impact";
  /** false = image only (no left-side text / buttons). Default true. */
  showContent?: boolean;
  scheduledEnabled?: boolean;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  activeDays?: string[];
}

export interface ContentField {
  key: string;
  label: string;
  value: string;
  /** Where on the page this field appears (admin groups fields by this). */
  group: string;
  kind?: "text" | "textarea" | "image" | "link";
  hint?: string;
}

export interface LandingSectionContent {
  key: string;
  name: string;
  enabled: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  logoImage?: string;
  partnerLogoImage?: string;
  secondaryLogoImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  quaternaryImage?: string;
  videoUrl?: string;
  audioUrl?: string;
  secondaryVideoUrl?: string;
  // Hero Banner Scheduling fields
  scheduledBannerEnabled?: boolean;
  scheduledBannerTitle?: string;
  scheduledBannerSubtitle?: string;
  scheduledBannerDescription?: string;
  scheduledBannerImage?: string;
  scheduledBannerImageAlt?: string;
  scheduledBannerStartDate?: string;
  scheduledBannerEndDate?: string;
  scheduledBannerStartTime?: string;
  scheduledBannerEndTime?: string;
  scheduledBannerButtonLabel?: string;
  scheduledBannerButtonHref?: string;
  scheduledBannerSecondaryButtonLabel?: string;
  scheduledBannerSecondaryButtonHref?: string;
  scheduledBannerShowContent?: boolean;
  scheduledBanners?: ScheduledBannerItem[];
  quote?: string;
  legalNotice?: string;
  lowerTitle?: string;
  lowerDescription?: string;
  bottomStatement?: string;
  secondaryTitle?: string;
  secondaryDescription?: string;
  supportTitle?: string;
  supportDescription?: string;
  regionTitle?: string;
  regionDescription?: string;
  phoneLabel?: string;
  phoneNumber?: string;
  contactEmail?: string;
  contactAddress?: string;
  altPhoneNumber?: string;
  availabilityText?: string;
  actionTitle?: string;
  requestTitle?: string;
  requestDescription?: string;
  inputPlaceholder?: string;
  submitLabel?: string;
  submittedLabel?: string;
  successMessage?: string;
  initiativeLabel?: string;
  quickLinksTitle?: string;
  servicesTitle?: string;
  initiativesTitle?: string;
  contactTitle?: string;
  sloganTitle?: string;
  immediateHelpTitle?: string;
  immediateHelpDescription?: string;
  supportNowLabel?: string;
  supportMissionTitle?: string;
  supportMissionDescription?: string;
  buttonLabel?: string;
  buttonHref?: string;
  secondaryButtonLabel?: string;
  secondaryButtonHref?: string;
  tertiaryButtonLabel?: string;
  tertiaryButtonHref?: string;
  slides?: LandingHeroSlide[];
  items?: LandingSectionItem[];
  /** Labelled field list (used by the new Contact page sections). */
  fields?: ContentField[];
  /** true = admin shows only `fields` for this section. */
  fieldsOnly?: boolean;
  /** true = section holds only fixed page text overrides. */
  textsOnly?: boolean;
}

// ---------------------------------------------------------------------------------------------
// Labelled-field helpers (shared by the Contact page + Main Footer editors in the admin).
//   group = where on the page it appears, label = what it is, hint = extra help.
// The website reads these by `key`, so never rename a key. Only `value` is saved from the admin.
// ---------------------------------------------------------------------------------------------
export const LINES = "Each new line = a new line on the website.";
export const cf = (group: string, key: string, label: string, value: string, extra: Partial<ContentField> = {}): ContentField => ({
  key,
  label,
  value,
  group,
  ...extra,
});

const FOOTER_QUICK: [string, string][] = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Our Services", "/services"],
  ["Our Initiatives", "/initiatives"],
  ["Volunteer With Us", "/volunteer/register"],
  ["Gallery", "/mokshagallery"],
  ["Contact Us", "/contact"],
];
const FOOTER_SERVICES: [string, string][] = [
  ["Dignified Cremation\nServices", "/services"],
  ["Antim Sanskar Assistance", "/services"],
  ["Dead Body Transportation", "/ambulanceservices"],
  ["Pandit & Ritual Support", "/panditservices"],
  ["Funeral Materials\n& Arrangements", "/furalservices"],
  ["Family Guidance & Support", "/specialservices"],
];
const FOOTER_INITIATIVES: [string, string][] = [
  ["Dignified Last Rites", "/initiatives"],
  ["Unclaimed Bodies Support", "/unclaimed-body-sewa"],
  ["Underprivileged Family\nAssistance", "/initiatives"],
  ["Volunteer & Seva Network", "/volunteer/register"],
  ["Community Welfare & Outreach", "/initiatives"],
  ["Awareness & Social\nResponsibility", "/blog"],
];
const FOOTER_VALUES: [string, string][] = [
  ["Compassion", "We serve with\nempathy and humanity."],
  ["Dignity", "Every life is treated\nwith respect."],
  ["Service", "We support every step\nof the final journey."],
  ["Trust", "Transparent, accountable\nand responsible."],
  ["Together", "United for a more\ncompassionate world."],
];
const footerLinks = (group: string, prefix: string, rows: [string, string][]): ContentField[] =>
  rows.flatMap(([label, href], i) => [
    cf(group, `${prefix}.${i + 1}.label`, `Link ${i + 1} – text`, label, label.includes("\n") ? { kind: "textarea", hint: LINES } : {}),
    cf(group, `${prefix}.${i + 1}.href`, `Link ${i + 1} – link`, href, { kind: "link" }),
  ]);

export const mainFooterFields: ContentField[] = [
  cf("Top gold band", "band.tagline", "Sentence on the left", "Stand with dignity. Serve with compassion."),
  cf("Top gold band – button 1", "band.btn1.label", "Button text", "Request Help"),
  cf("Top gold band – button 1", "band.btn1.href", "Button link", "/request-help", { kind: "link" }),
  cf("Top gold band – button 2", "band.btn2.label", "Button text", "Donate Now"),
  cf("Top gold band – button 2", "band.btn2.href", "Button link", "/donation", { kind: "link" }),
  cf("Top gold band – button 3", "band.btn3.label", "Button text", "Become a Volunteer"),
  cf("Top gold band – button 3", "band.btn3.href", "Button link", "/volunteer/register", { kind: "link" }),
  cf("Brand column (left)", "brand.name", "Brand name", "Moksha Sewa", { hint: "Also used as the logo's alt text." }),
  cf("Brand column (left)", "brand.tagline", "Yellow line under logo", "A Namo Gange Trust Initiative"),
  cf("Brand column (left)", "brand.description", "Paragraph", "We stand with the forgotten, the unclaimed and the helpless to ensure every life's final journey is dignified, peaceful and respectful.", { kind: "textarea" }),
  cf("Brand column (left)", "brand.logo", "Moksha Sewa logo (white)", "/homelogo/mok-footer-white.png", { kind: "image" }),
  cf("Brand column (left)", "brand.partnerLogo", "Namo Gange logo", "/footer/am.png", { kind: "image" }),
  cf("Brand column (left)", "brand.partnerLogoAlt", "Namo Gange logo – alt text", "Namo Gange - A Journey to Healthy World"),
  cf("Footer background", "bg.image", "Ghat background photo", "/footer/goldback.png", { kind: "image" }),
  cf("Footer background", "bg.imageAlt", "Ghat background photo – alt text", "Moksha Sewa Sacred Varanasi Ghat Scenic Sunset Footer"),
  cf("Column – Quick Links", "quick.title", "Column heading", "Quick Links"),
  ...footerLinks("Column – Quick Links", "quick", FOOTER_QUICK),
  cf("Column – Our Services", "services.title", "Column heading", "Our Services"),
  ...footerLinks("Column – Our Services", "services", FOOTER_SERVICES),
  cf("Column – Our Seva Initiatives", "initiatives.title", "Column heading", "Our Seva Initiatives"),
  ...footerLinks("Column – Our Seva Initiatives", "initiatives", FOOTER_INITIATIVES),
  cf("Our Global Presence box", "presence.title", "Heading", "Our Global Presence", { hint: "The 3 office cards inside this box (address / phone) are edited in Contact Page → section 6." }),
  cf("Our Global Presence box", "presence.bgImage", "Box background picture", "/footer/image.webp", { kind: "image" }),
  ...FOOTER_VALUES.flatMap(([title, desc], i) => [
    cf(`Values band – item ${i + 1}`, `value${i + 1}.title`, "Title", title),
    cf(`Values band – item ${i + 1}`, `value${i + 1}.desc`, "Text", desc, { kind: "textarea", hint: LINES }),
  ]),
  cf("Bottom bar – left text", "bottom.copyright", "Copyright line (after the year)", "Moksha Sewa – Dignified Last Rites & Support", { hint: "The “©” and the current year are added automatically before this text." }),
  cf("Bottom bar – left text", "bottom.initiative", "Middle text", "A Initiative of Namo Gange Trust"),
  cf("Bottom bar – left text", "bottom.rights", "Last text", "All Rights Reserved."),
  cf("Bottom bar – right links", "legal1.label", "Link 1 text", "Sitemap"),
  cf("Bottom bar – right links", "legal1.href", "Link 1 address", "/sitemap.xml", { kind: "link" }),
  cf("Bottom bar – right links", "legal2.label", "Link 2 text", "Privacy Policy"),
  cf("Bottom bar – right links", "legal2.href", "Link 2 address", "/privacy-policy", { kind: "link" }),
  cf("Bottom bar – right links", "legal3.label", "Link 3 text", "Terms & Conditions"),
  cf("Bottom bar – right links", "legal3.href", "Link 3 address", "/terms", { kind: "link" }),
  cf("Bottom bar – right links", "bottom.designedBy", "“Designed by” text", "Designed & Developed by"),
  cf("Bottom bar – right links", "bottom.designerLogo", "Developer logo (red box)", "/assets/encodency-logo.png", { kind: "image" }),
  cf("Bottom bar – right links", "bottom.designerLogoAlt", "Developer logo – alt text", "enCodency Pvt. Ltd."),
  cf("Pop-up message", "popup.successMessage", "Message shown after the footer request is sent", "Thank you for reaching out. Our support team will contact you shortly."),
];

// Older websites saved footer text in top-level props / `items[]`. Keep those in step with the fields so
// the other footer variants (Moksha / Partnership footer) and any data saved before this editor still work.
const FOOTER_TOP_PROPS: [string, keyof LandingSectionContent][] = [
  ["band.tagline", "actionTitle"],
  ["band.btn1.label", "secondaryButtonLabel"],
  ["band.btn1.href", "secondaryButtonHref"],
  ["band.btn2.label", "buttonLabel"],
  ["band.btn2.href", "buttonHref"],
  ["band.btn3.label", "tertiaryButtonLabel"],
  ["band.btn3.href", "tertiaryButtonHref"],
  ["brand.name", "title"],
  ["brand.tagline", "eyebrow"],
  ["brand.description", "description"],
  ["quick.title", "quickLinksTitle"],
  ["services.title", "servicesTitle"],
  ["popup.successMessage", "successMessage"],
];
const FOOTER_VALUE_ITEM_START = 14;
const FOOTER_LEGAL_ITEM_START = 19;

function mergeFooterFields(base: LandingSectionContent, saved?: LandingSectionContent): LandingSectionContent {
  const savedByKey = new Map((saved?.fields ?? []).map((f) => [f.key, f.value]));
  const baseItems = base.items ?? [];
  const legacy = (key: string): string | undefined => {
    const top = FOOTER_TOP_PROPS.find(([k]) => k === key);
    if (top) return base[top[1]] as string | undefined;
    const v = /^value(\d)\.(title|desc)$/.exec(key);
    if (v) return baseItems[FOOTER_VALUE_ITEM_START + Number(v[1]) - 1]?.[v[2] === "title" ? "title" : "description"];
    const l = /^legal(\d)\.(label|href)$/.exec(key);
    if (l) return baseItems[FOOTER_LEGAL_ITEM_START + Number(l[1]) - 1]?.[l[2] === "label" ? "label" : "href"];
    return undefined;
  };
  const fields = mainFooterFields.map((f) => {
    const sv = savedByKey.get(f.key);
    if (typeof sv === "string") return { ...f, value: sv };
    const lg = legacy(f.key);
    return lg && lg.trim() ? { ...f, value: lg } : f;
  });
  const get = (k: string) => fields.find((f) => f.key === k)?.value ?? "";
  const out: LandingSectionContent = { ...base, name: "Main Footer (all pages except Contact)", fields, fieldsOnly: true };
  FOOTER_TOP_PROPS.forEach(([k, prop]) => {
    (out as unknown as Record<string, unknown>)[prop] = get(k);
  });
  const items = [...baseItems];
  for (let i = 1; i <= 5; i++) {
    const idx = FOOTER_VALUE_ITEM_START + i - 1;
    items[idx] = { ...(items[idx] ?? {}), title: get(`value${i}.title`), description: get(`value${i}.desc`) };
  }
  for (let i = 1; i <= 3; i++) {
    const idx = FOOTER_LEGAL_ITEM_START + i - 1;
    items[idx] = { ...(items[idx] ?? {}), label: get(`legal${i}.label`), href: get(`legal${i}.href`) };
  }
  out.items = items;
  return out;
}

export const defaultLandingSections: LandingSectionContent[] = [
  {
    key: "hero",
    name: "Hero Slider",
    enabled: true,
    eyebrow: "Moksha Sewa",
    title: "When a Family Needs Help,\nWe Arrange the Essentials",
    subtitle:
      "We help eligible families in Delhi NCR with final journey transport, cremation arrangements and essential ritual materials.",
    description: "Elderly pandit and family praying at the river ghat with ritual thali for Moksha Sewa",
    image: "/hero-images/hero-essentials-sewa.jpg",
    logoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164952/moksha-sewa/hero-images/image6.png",
    initiativeLabel: "An Initiative of Namo Gange Trust",
    buttonLabel: "Request Free Sewa",
    buttonHref: "/request-help",
    supportTitle: "We are here to support with care, respect and compassion.",
    supportDescription: "You are not alone. We are with you.",
    regionTitle: "Delhi • Ghaziabad • Noida",
    regionDescription: "Currently serving with care in",
    secondaryButtonLabel: "Call Helpline · 92201 47229",
    secondaryButtonHref: "tel:+919220147229",
    slides: [
      {
        title: "When a Family Needs Help,\nWe Arrange the Essentials",
        headingHighlight: "We Arrange the Essentials",
        description:
          "We help eligible families in Delhi NCR with final journey transport, cremation arrangements and essential ritual materials.",
        image: "/hero-images/hero-essentials-sewa.jpg",
        alt: "Elderly pandit and family praying at the river ghat with ritual thali for Moksha Sewa",
        buttonLabel: "Request Free Sewa",
        buttonHref: "/request-help",
        secondaryButtonLabel: "Call Helpline · 92201 47229",
        secondaryButtonHref: "tel:+919220147229",
        variant: "default",
        showContent: true,
      },
      {
        title: "Dignity in Every\nFinal Journey",
        description:
          "Free last-rites assistance in Delhi NCR for eligible families facing financial hardship, people without family support, and authorised unclaimed cases.",
        image: "/hero-images/hero-ghat-v2.jpg",
        alt: "Moksha Sewa team helping a helpless family with a dignified final journey",
        buttonLabel: "Request Free Sewa",
        buttonHref: "/request-help",
        secondaryButtonLabel: "Call Helpline",
        secondaryButtonHref: "tel:+919220147229",
        variant: "default",
        showContent: true,
      },
      {
        title: "No One Leaves\nWithout Final Dignity.",
        headingHighlight: "Without Final Dignity.",
        description: "Respectful last rites for authorised unclaimed cases.",
        descriptionHighlight: "Respectful last rites",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164948/moksha-sewa/hero-images/image2.png",
        alt: "Moksha Sewa volunteers providing dignified last rites support for an authorised unclaimed case",
        buttonLabel: "Know Our Mission",
        buttonHref: "/about",
        secondaryButtonLabel: "Support This Mission",
        secondaryButtonHref: "/donation",
        variant: "default",
        showContent: true,
      },
      {
        title: "Be the Reason\nDignity Reaches Someone.",
        headingHighlight: "Dignity Reaches Someone.",
        description: "Your support brings dignity through every farewell.",
        descriptionHighlight: "dignity",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164950/moksha-sewa/hero-images/image3.png",
        alt: "Moksha Sewa volunteers supporting an elderly couple with dignity and compassion",
        buttonLabel: "Support This Mission",
        buttonHref: "/donation",
        secondaryButtonLabel: "Become a Volunteer",
        secondaryButtonHref: "/volunteer/register",
        variant: "default",
        showContent: true,
      },
      {
        title: "When a Family Cannot\nAfford a Final Farewell.",
        headingHighlight: "Afford a Final Farewell.",
        description: "Humanity stands beside families through every farewell.",
        descriptionHighlight: "families",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164954/moksha-sewa/hero-images/image7.png",
        alt: "Moksha Sewa volunteers standing beside a grieving family with dignity and compassion",
        buttonLabel: "Request Support",
        buttonHref: "/request-help",
        secondaryButtonLabel: "Support a Family",
        secondaryButtonHref: "/donation",
        variant: "family-support",
        showContent: true,
      },
      {
        title: "Final Journey to Prayer\nWe Stand Beside Them.",
        headingHighlight: "We Stand Beside Them.",
        description: "Transport and rituals support families with compassion.",
        descriptionHighlight: "with compassion.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164955/moksha-sewa/hero-images/image8.png",
        alt: "Moksha Sewa transport, rituals and family support during a dignified final journey",
        buttonLabel: "Explore Our Sewa",
        buttonHref: "/prayerhallservices",
        secondaryButtonLabel: "Support This Mission",
        secondaryButtonHref: "/donation",
        variant: "journey-prayer",
        showContent: true,
      },
      {
        title: "Be the Reason\nDignity Reaches Someone.",
        headingHighlight: "Dignity Reaches Someone.",
        description: "Your time brings comfort, care and compassion.",
        descriptionHighlight: "care and compassion.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164966/moksha-sewa/hero-images/volunteer-impact-v2.png",
        alt: "Moksha Sewa volunteers serving with compassion and dignity",
        buttonLabel: "Become a Volunteer",
        buttonHref: "/volunteer/register",
        secondaryButtonLabel: "Support This Mission",
        secondaryButtonHref: "/donation",
        variant: "volunteer-impact",
        showContent: true,
      },
    ],
    items: [
      { value: "Delhi NCR", label: "", icon: "map-pin" },
      { value: "Free for eligible cases", label: "", icon: "layers" },
      { value: "24×7 Helpline", label: "", icon: "phone" },
    ],
  },
  {
    key: "who-we-help",
    name: "Who We Help",
    enabled: true,
    title: "Who We Help",
    description:
      "Moksha Sewa offers free last-rites support in Delhi NCR with dignity, respect and sensitivity.",
    items: [
      {
        title: "Authorised\nUnclaimed Cases",
        description:
          "We help arrange last rites for unclaimed persons after receiving the required authorisation.",
        image: "/assets/who-we-help/authorised-unclaimed.jpg",
      },
      {
        title: "People Without\nFamily Support",
        description:
          "When no family member is available to arrange the last rites, we help with the essential arrangements.",
        image: "/assets/who-we-help/without-family.jpg",
      },
      {
        title: "Families Facing\nFinancial Hardship",
        description:
          "We help eligible families who cannot afford essential last-rites arrangements.",
        image: "/assets/who-we-help/financial-hardship.jpg",
      },
    ],
  },
  {
    key: "practical-support",
    name: "Practical Sewa Support",
    enabled: true,
    eyebrow: "Our Sewa",
    title: "Essential Support for a\nDignified Final Journey",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165233/moksha-sewa/assets/km.jpg",
    sloganTitle: "Together, We Serve with Dignity",
    immediateHelpTitle: "Need Immediate Help?",
    immediateHelpDescription: "Our team is available 24x7 to support you.",
    supportNowLabel: "Support Now",
    supportMissionTitle: "Support Our Mission",
    supportMissionDescription: "Your support can bring dignity to many final journeys.",
    description:
      "Moksha Sewa ensures that every individual—regardless of their circumstances—receives a respectful and dignified farewell with complete care and compassion.",
    items: [
      { title: "Ambulance & Final Journey Van", description: "Respectful transport for the deceased from hospital/home to cremation ground.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165188/moksha-sewa/assets/how-we-help/one.png", features: ["24x7 Availability", "Safe & Timely Transport", "Trained & Verified Partners"] },
      { title: "Cremation Coordination", description: "Support in arranging cremation ground coordination and required formalities.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165198/moksha-sewa/assets/how-we-help/two.png", features: ["Cremation Ground Support", "Essential Arrangements", "Clean & Respectful Process"] },
      { title: "Ritual & Priest Support", description: "Priest, wood, cloth, flowers and all ritual essentials arranged.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165189/moksha-sewa/assets/how-we-help/pandit.png", features: ["Experienced Priests", "Ritual Essentials", "As Per Tradition & Customs"] },
      { title: "Family & On-Ground Support", description: "Guidance, volunteers and documentation assistance at every step.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165195/moksha-sewa/assets/how-we-help/three.png", features: ["Volunteer Support", "Documentation Help", "Emotional Support"] },
    ],
  },
  {
    key: "family-need",
    name: "Family Need",
    enabled: true,
    eyebrow: "Practical Sewa Support",
    title: "When a Family Needs Help,\nWe Arrange the Essentials",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165242/moksha-sewa/assets/manish.jpg",
    description:
      "During a difficult final journey, families may need more than arrangements—they may need guidance, coordination and someone willing to stand beside them.",
    items: [
      { title: "Verified Support", description: "For eligible cases" },
      { title: "Guided Assistance", description: "With sensitivity\nand respect" },
      { title: "Local Coordination", description: "Across the current\nservice region" },
    ],
  },
  {
    key: "how-sewa-works",
    name: "How Sewa Works",
    enabled: true,
    eyebrow: "How Sewa Works",
    title: "Support With Care, Verification & Responsibility",
    description: "A simple process. Compassionate support. Dignified final journey.",
    items: [
      { value: "01", title: "Request Sewa Help", description: "Share the basic\ncase details." },
      { value: "02", title: "Case Verification", description: "Our team reviews the need\nand applicable requirements." },
      { value: "03", title: "Sewa Coordination", description: "Required assistance is\ncoordinated based on\navailability." },
      { value: "04", title: "Dignified Final Journey", description: "The family/case receives\ncompassionate on-ground\nassistance." },
    ],
  },
  {
    key: "compassion",
    name: "Compassion Section",
    enabled: true,
    eyebrow: "CREMATION & LAST RITES SUPPORT",
    title: "When a Family Needs Help\nWe Arrange the Essentials",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165085/moksha-sewa/assets/chatgpt.png",
    phoneLabel: "Call for Help",
    phoneNumber: "9220147229",
    secondaryTitle: "Priest Support",
    secondaryDescription: "Experienced & Verified",
    description:
      "At Moksha Sewa, we support economically weaker families and legally authorised unclaimed cases with practical final-rites coordination. Our team helps coordinate transport, ritual guidance, essential materials, relief support and on-ground volunteers after verification and required formalities.",
    buttonLabel: "Request Sewa Support",
    buttonHref: "/request-help",
  },
  {
    key: "humanitarian-commitment",
    name: "Our Humanitarian Commitment",
    enabled: true,
    eyebrow: "Our Humanitarian Commitment",
    title: "No One Should Leave\nThis World Without Dignity.",
    items: [
      { title: "Legally Authorised Cases", description: "We support only legally authorised unclaimed cases." },
      { title: "Dignified Final Rites", description: "Every soul deserves a respectful and dignified farewell." },
      { title: "Compassionate Human Presence", description: "Our volunteers stand with care, respect and humanity." },
    ],
  },
  {
    key: "sewa-stories",
    name: "Sewa Stories",
    enabled: true,
    title: "Sewa Stories",
    items: [
      { title: "ECONOMICALLY WEAKER FAMILY", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165001/moksha-sewa/assets/about-optimized/family-support.webp" },
      { title: "ELDERLY WITHOUT SUPPORT", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165004/moksha-sewa/assets/about-optimized/hearse-van.webp" },
      { title: "UNCLAIMED BODY CASE", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164996/moksha-sewa/assets/about-optimized/cremation-ritual.webp" },
    ],
  },
  {
    key: "support-matters",
    name: "Why Your Support Matters",
    enabled: true,
    eyebrow: "Why Your Support Matters",
    title: "A Dignified Farewell\nShould Never Depend on\na Family's Ability to Pay.",
    subtitle: "Your contribution helps extend verified last-rites assistance where support is genuinely needed.",
    description:
      "Your support helps us coordinate essential assistance, mobilise volunteers and stand beside eligible families during a difficult final journey.",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164962/moksha-sewa/hero-images/support-mission-ghat.png",
    buttonLabel: "Support This Mission",
    buttonHref: "/donation",
  },
  {
    key: "join-mission",
    name: "Join The Mission",
    enabled: true,
    eyebrow: "Join The Mission",
    title: "There Is a Place for Everyone in Sewa",
    description:
      "Every act of kindness helps us bring dignity, compassion and support to those who need it most in their final journey.",
    items: [
      { title: "Give in Sewa", label: "Donate", description: "Help extend dignified final-rites\nsupport to eligible cases.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165146/moksha-sewa/assets/donation-images/donate-sewa.png", href: "/donation" },
      { title: "Serve in Sewa", label: "Volunteer", description: "Give your valuable time, presence,\nand compassionate support.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165150/moksha-sewa/assets/donation-images/volunteer-sewa.png", href: "/volunteer/register" },
      { title: "Partner in Sewa", label: "Partner", description: "CSR, institutions, hospitals, and\nvarious community partners.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165148/moksha-sewa/assets/donation-images/partner-sewa.png", href: "/partnership" },
    ],
  },
  {
    key: "support-in-action",
    name: "Your Support In Action",
    enabled: true,
    eyebrow: "Your Support In Action",
    title: "Helping Complete a Final Journey With Dignity",
    buttonLabel: "Support Our Mission",
    buttonHref: "/donation",
    items: [
      { title: "Final Journey\nTransport", description: "Safe and respectful transport of the departed to the cremation facility.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165185/moksha-sewa/assets/how-we-help/five.png" },
      { title: "Cremation\nCoordination", description: "Coordinating with crematoriums and ensuring a smooth cremation process.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165187/moksha-sewa/assets/how-we-help/four.png" },
      { title: "Ritual\nEssentials", description: "Providing essential items required for the final rites and rituals.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165018/moksha-sewa/assets/about-optimized/samagri.webp" },
      { title: "Priest & Ritual\nGuidance", description: "Arranging experienced priests who guide and conduct the final rites with respect.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165010/moksha-sewa/assets/about-optimized/pandit-ji.webp" },
      { title: "On-Ground\nSupport", description: "Our team stands beside the family, providing support and care at every step.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165001/moksha-sewa/assets/about-optimized/family-support.webp" },
    ],
  },
  {
    key: "trust-transparency",
    name: "Trust & Transparency",
    enabled: true,
    eyebrow: "Sewa With Responsibility",
    title: "Trust &\nTransparency",
    description: "Our commitment to transparency, integrity and responsible service.",
    logoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165176/moksha-sewa/assets/footer-moksha-mark.png",
    partnerLogoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164958/moksha-sewa/hero-images/namo-gange-logo.webp",
    secondaryLogoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164957/moksha-sewa/hero-images/namo-gange-logo.png",
    secondaryImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165060/moksha-sewa/assets/about-reference/story-ghat-temple.png",
    quote: "We believe in being open, accountable and answerable\nto all those who walk with us in this mission.",
    legalNotice: "Namo Gange Trust is registered under the Indian Trusts Act.\nAll donations are utilized for humanitarian last-rites sewa.",
    lowerTitle: "Transparency in every step.",
    lowerDescription: "Moksha Sewa follows responsible practices, transparency and applicable legal norms to ensure trust.",
    bottomStatement: "A mission of compassion. | A commitment to transparency. | A promise of accountability.",
    buttonLabel: "Know About The Trust",
    buttonHref: "/about",
    items: [
      { title: "About\nNamo Gange Trust", description: "Learn about our vision, mission, values, community purpose, commitment while staying connected." },
      { title: "Governance &\nPolicies", description: "Understand our governance, policies, ethical standards, accountability, and processes clearly." },
      { title: "Impact /\nReports", description: "Explore our impact, reports, case highlights, progress, outcomes and shared responsibility clearly." },
      { title: "Donation &\nRefund Policy", description: "Read about donations, fund use, refunds, policies, transparency and responsible management clearly." },
      { title: "SEWA", description: "Service with\ncompassion" },
      { title: "INTEGRITY", description: "Ethical actions,\nhonest intent" },
      { title: "TRANSPARENCY", description: "Open processes,\nclear communication" },
      { title: "ACCOUNTABILITY", description: "Answerable to all,\nalways improving" },
    ],
  },
  {
    key: "spiritual-blessings",
    name: "Blessings From Spiritual Leaders",
    enabled: true,
    eyebrow: "Blessings & Good Wishes",
    title: "Blessings from Spiritual Leaders",
    subtitle: "पूज्य गुरुजनों का आशीर्वाद",
    // upload the blessing video here; portrait or landscape is detected automatically
    videoUrl: "",
    image: "/blessings/guruji-portrait.jpg",
    availabilityText: "1:48",
    secondaryButtonLabel: "Watch the Blessing",
    secondaryTitle: "Services featured in the video",
    buttonLabel: "Watch More Moksha Sewa Videos",
    buttonHref: "/mokshavediogallery",
    items: [
      {
        title: "HH Shri Rajrajeshwar Guruji",
        subtitle: "Founder, International Siddhashram Shakti Centre, Harrow, London",
        description: "Guruji founded the Centre in 2000. His work in the UK spans community service, interfaith dialogue and Hindu cultural programmes.",
        label: "Blessings for Moksha Sewa",
        value: "Guruji offers his blessings to Moksha Sewa, a Namo Gange Trust initiative helping families arrange dignified final rites and receive practical support.",
      },
      { title: "Final Journey Transport" },
      { title: "Cremation Coordination" },
      { title: "Ritual & Priest Support" },
      { title: "On-Ground Family Support" },
    ],
  },
  {
    key: "journey-glimpse",
    name: "Glimpse Of Journey",
    enabled: true,
    eyebrow: "Sewa In Action",
    title: "Moments of Compassion, Service & Dignity",
    buttonLabel: "View Sewa Gallery",
    buttonHref: "/mokshagallery",
    items: [
      { title: "On-Ground Sewa", description: "Compassionate support on the ground, ensuring every step of the journey is handled with care.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165453/moksha-sewa/assets/sewa/on_ground_image.png" },
      { title: "Volunteer Sewa", description: "Dedicated volunteers selflessly giving their time and energy to serve those in need.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165460/moksha-sewa/assets/sewa/voluteer_sewa_image.png" },
      { title: "Ritual Support", description: "Providing ritual essentials and guidance with dignity, respect and authenticity.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165457/moksha-sewa/assets/sewa/ritual_support_image.png" },
      { title: "Community Outreach", description: "Building awareness, extending care and supporting communities with empathy.", image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165451/moksha-sewa/assets/sewa/community_outreach_image.png" },
    ],
  },
  {
    key: "final-act",
    name: "One Final Act Of Humanity",
    enabled: true,
    eyebrow: "One Final Act of Humanity",
    title: "When No One Else Is There,\nHumanity Must Be.",
    description:
      "Stand with Moksha Sewa in helping ensure dignity, compassion and respect in the final journey of those we are able to support.",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164960/moksha-sewa/hero-images/one-final-act-humanity.png",
    logoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165176/moksha-sewa/assets/footer-moksha-mark.png",
    partnerLogoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164958/moksha-sewa/hero-images/namo-gange-logo.webp",
    secondaryTitle: "Moksha Sewa",
    initiativeLabel: "A Namo Gange Trust Initiative",
    buttonLabel: "Request Sewa Help",
    buttonHref: "/request-help",
    secondaryButtonLabel: "Support This Mission",
    secondaryButtonHref: "/donation",
  },
  {
    key: "faq",
    name: "FAQ",
    enabled: true,
    eyebrow: "Help & Information",
    title: "Frequently Asked Questions",
    description: "Find quick answers to common questions about Moksha Sewa, our services and how you can get involved.",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165160/moksha-sewa/assets/faq/bg.png",
    logoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165236/moksha-sewa/assets/logo-moksha-seva.png",
    items: [
      {
        title: "Who can request Moksha Sewa support?",
        description:
          "Moksha Sewa support can be requested by families, authorised representatives, institutions and individuals who need assistance with last rites and related services.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165167/moksha-sewa/assets/faq/request.png",
      },
      {
        title: "Does Moksha Sewa assist with legally authorised unclaimed bodies?",
        description:
          "Yes. Subject to applicable legal permissions and local procedures, Moksha Sewa can assist with legally authorised unclaimed body cases.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165165/moksha-sewa/assets/faq/legally.png",
      },
      {
        title: "What cremation and last-rites assistance is available?",
        description:
          "Moksha Sewa provides assistance and coordination for cremation, transportation, essential last-rites arrangements and other support based on the circumstances.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165161/moksha-sewa/assets/faq/cremation.png",
      },
      {
        title: "Where is Moksha Sewa currently available?",
        description:
          "Moksha Sewa services are currently available in selected locations. Please contact the team to confirm availability in your area.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165173/moksha-sewa/assets/faq/where_is_moksha.png",
      },
      {
        title: "How can I become a volunteer?",
        description:
          "You can express your interest in volunteering by contacting the Moksha Sewa team and sharing your basic details and preferred area of support.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165172/moksha-sewa/assets/faq/volunteer.png",
      },
      {
        title: "How can I support Moksha Sewa through a donation?",
        description:
          "You can support Moksha Sewa through an authorised donation channel. Contact the organisation for current donation details and available donation options.",
        image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165169/moksha-sewa/assets/faq/support.png",
      },
    ],
  },
  {
    key: "footer",
    name: "Main Footer (all pages except Contact)",
    enabled: true,
    fieldsOnly: true,
    fields: mainFooterFields,
    eyebrow: "A Namo Gange Trust Initiative",
    title: "Moksha Sewa",
    subtitle: "Seva • Samman • Samarpan",
    description: "We stand with the forgotten, the unclaimed and the helpless to ensure every life's final journey is dignified, peaceful and respectful.",
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165175/moksha-sewa/assets/footer-ghat-sunset.png",
    logoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165176/moksha-sewa/assets/footer-moksha-mark.png",
    partnerLogoImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165261/moksha-sewa/assets/namo-gange-logo.webp",
    secondaryImage: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165347/moksha-sewa/assets/request_support.webp",
    bottomStatement: "© 2026 Moksha Sewa – Dignified Last Rites & Support | A Initiative of Namo Gange Trust | All Rights Reserved.",
    actionTitle: "Stand with dignity. Serve with compassion.",
    contactAddress: "Delhi • Ghaziabad • Noida, India",
    phoneNumber: "9220147229",
    contactEmail: "info@mokshasewa.org",
    availabilityText: "We are available\n24/7 for you",
    quickLinksTitle: "Quick Links",
    servicesTitle: "Our Services",
    initiativesTitle: "Our Seva Initiatives",
    contactTitle: "Contact Us",
    requestTitle: "Request Support",
    requestDescription: "Share your email and our support team will contact you.",
    inputPlaceholder: "Your email address",
    submitLabel: "Send Request",
    submittedLabel: "Submitted",
    successMessage: "Thank you for reaching out. Our support team will contact you shortly.",
    secondaryButtonLabel: "Request Help",
    secondaryButtonHref: "/request-help",
    tertiaryButtonLabel: "Become a Volunteer",
    tertiaryButtonHref: "/volunteer/register",
    initiativeLabel: "A Initiative of Namo Gange Trust",
    buttonLabel: "Donate Now",
    buttonHref: "/donation",
    items: [
      { label: "Home", href: "/" }, { label: "About Us", href: "/about" }, { label: "Gallery", href: "/mokshagallery" }, { label: "Blog", href: "/blog" }, { label: "Contact Us", href: "/contact" },
      { label: "Request Sewa Help", href: "/request-help" }, { label: "Transport Coordination", href: "/ambulanceservices" }, { label: "Ritual Material Support", href: "/furalservices" }, { label: "Priest Guidance", href: "/panditservices" }, { label: "Family Guidance", href: "/specialservices" }, { label: "Unclaimed Body Sewa", href: "/unclaimed-body-sewa" },
      { label: "Unclaimed Bodies Support", href: "/mortal-records" }, { label: "Volunteer Programme", href: "/volunteer/register" }, { label: "Awareness & Outreach", href: "/blog" },
      { title: "Compassion", description: "We serve with\nempathy and humanity." }, { title: "Dignity", description: "Every life is treated\nwith respect." }, { title: "Service", description: "We support every step\nof the final journey." }, { title: "Trust", description: "Transparent, accountable\nand responsible." }, { title: "Together", description: "United for a more\ncompassionate world." },
      { label: "Sitemap", href: "/sitemap.xml" }, { label: "Privacy Policy", href: "/privacy-policy" }, { label: "Terms & Conditions", href: "/terms" },
    ],
  },
  {
    key: "topbar",
    name: "Topbar",
    enabled: true,
    title: "Sewa Available in Delhi • Ghaziabad • Noida | 24×7 Last-Rites Assistance | Unclaimed & Needy Family Support",
    secondaryTitle: "Login",
    items: [
      { label: "User Login", href: "/login" },
      { label: "Admin Login", href: "admin" },
    ],
  },
  {
    key: "navbar",
    name: "Navbar",
    enabled: true,
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165236/moksha-sewa/assets/logo-moksha-seva.png",
    items: [
      { label: "Home", href: "/" }, { label: "About Us", href: "/about" }, { label: "Sewa & Support", href: "#services" },
      { label: "Ground Support", href: "/prayerhallservices" }, { label: "Support for Needy Families", href: "/specialservices" }, { label: "Ambulance & Body Transport", href: "/ambulanceservices" }, { label: "Ritual Material Support", href: "/furalservices" }, { label: "Priest & Ritual Guidance", href: "/panditservices" }, { label: "Unclaimed Body Sewa", href: "/unclaimed-body-sewa" },
      { label: "Our Work", href: "/mortal-records" }, { label: "Photo Gallery", href: "/mokshagallery" }, { label: "Videos", href: "/mokshavediogallery" },
      { label: "Join Us", href: "/volunteer/register" }, { label: "Become a Volunteer", href: "/volunteer/register" }, { label: "CSR Partnership", href: "/csr" }, { label: "Partner With Us", href: "/partnership" },
      { label: "Help & Information", href: "/request-help" }, { label: "How to Request Help", href: "/request-help" }, { label: "Blog & Awareness", href: "/blog" },
      { label: "Media", href: "/media" }, { label: "Careers", href: "/careers" },
      { label: "Contact Us", href: "/contact" }, { label: "Request Help", href: "/request-help" }, { label: "Donate", href: "/donation" },
    ],
  },
];

function mergeLandingSectionsBase(sections?: LandingSectionContent[]): LandingSectionContent[] {
  if (!sections?.length) return defaultLandingSections;
  const byKey = new Map(sections.map((section) => [section.key, section]));
  return defaultLandingSections.map((fallback) => {
    const saved = byKey.get(fallback.key);
    if (
      fallback.key === "join-mission" &&
      saved &&
      (saved.title === "Stand With Moksha Sewa" ||
        saved.description === "Support the mission as a donor, volunteer or partner." ||
        saved.items?.some((item) => item.image?.startsWith("/assets/about-optimized/")))
    ) {
      return fallback;
    }
    if (!saved) return fallback;
    const items = fallback.items?.length
      ? [
        ...fallback.items.map((item, index) => ({ ...item, ...(saved.items?.[index] ?? {}) })),
        ...(saved.items?.slice(fallback.items.length) ?? []),
      ]
      : saved.items;
    const slides = saved.slides?.length ? saved.slides : fallback.slides;
    return normalizeLandingSection({
      ...fallback,
      ...saved,
      items,
      slides,
      scheduledBanners: saved.scheduledBanners ?? fallback.scheduledBanners,
      enabled: saved.enabled !== false,
    }, fallback);
  });
}

const genericTextLimits: Partial<Record<keyof LandingSectionContent, number>> = {
  name: 80,
  eyebrow: 70,
  title: 120,
  subtitle: 140,
  description: 260,
  quote: 260,
  legalNotice: 200,
  lowerTitle: 90,
  lowerDescription: 220,
  bottomStatement: 240,
  secondaryTitle: 80,
  secondaryDescription: 140,
  supportTitle: 160,
  supportDescription: 120,
  regionTitle: 90,
  regionDescription: 90,
  phoneLabel: 40,
  phoneNumber: 24,
  contactEmail: 100,
  contactAddress: 180,
  altPhoneNumber: 24,
  availabilityText: 120,
  actionTitle: 90,
  requestTitle: 90,
  requestDescription: 180,
  inputPlaceholder: 70,
  submitLabel: 40,
  submittedLabel: 40,
  successMessage: 180,
  initiativeLabel: 90,
  quickLinksTitle: 50,
  servicesTitle: 50,
  initiativesTitle: 50,
  contactTitle: 50,
  buttonLabel: 40,
  secondaryButtonLabel: 40,
  tertiaryButtonLabel: 40,
  sloganTitle: 90,
  immediateHelpTitle: 70,
  immediateHelpDescription: 120,
  supportNowLabel: 40,
  supportMissionTitle: 70,
  supportMissionDescription: 140,
};

const itemTextLimits: Partial<Record<keyof LandingSectionItem, number>> = {
  title: 120,
  label: 70,
  subtitle: 120,
  value: 50,
  description: 260,
};

const slideTextLimits: Partial<Record<keyof LandingHeroSlide, number>> = {
  title: 110,
  description: 160,
  alt: 180,
  buttonLabel: 40,
  secondaryButtonLabel: 40,
};

function withEllipsis(value: string) {
  const truncated = value
    .trimEnd()
    .replace(/[.\u2026]+$/g, "");
  return `${truncated}...`;
}

function truncateText(value: string | undefined, limit: number, fallback?: string) {
  if (!value) return value;
  const next = value.trim();
  const fallbackText = fallback?.trim();
  if (fallbackText && next.startsWith(fallbackText) && next.slice(fallbackText.length).trim()) {
    return withEllipsis(fallbackText);
  }
  if (value.length <= limit) return value;
  return withEllipsis(value.slice(0, Math.max(0, limit - 3)));
}

function limitFromFallback(value: string | undefined, generic: number) {
  return value ? Math.max(value.length, generic) : generic;
}

export function normalizeLandingSection(section: LandingSectionContent, fallback: LandingSectionContent): LandingSectionContent {
  const normalized: LandingSectionContent = { ...section };
  (Object.keys(genericTextLimits) as (keyof LandingSectionContent)[]).forEach((key) => {
    const value = normalized[key];
    if (typeof value === "string") {
      const fallbackValue = fallback[key] as string | undefined;
      const limit = limitFromFallback(fallbackValue, genericTextLimits[key] ?? 160);
      (normalized as unknown as Record<string, unknown>)[key] = truncateText(value, limit, fallbackValue);
    }
  });

  normalized.items = section.items?.map((item, index) => {
    const fallbackItem = fallback.items?.[index];
    const next = { ...item };
    (Object.keys(itemTextLimits) as (keyof LandingSectionItem)[]).forEach((key) => {
      const value = next[key];
      if (typeof value === "string") {
        const fallbackValue = fallbackItem?.[key] as string | undefined;
        (next as unknown as Record<string, unknown>)[key] = truncateText(
          value,
          limitFromFallback(fallbackValue, itemTextLimits[key] ?? 120),
          fallbackValue
        );
      }
    });
    next.features = item.features?.map((feature, featureIndex) =>
      truncateText(feature, limitFromFallback(fallbackItem?.features?.[featureIndex], 80), fallbackItem?.features?.[featureIndex]) ?? ""
    );
    return next;
  });

  normalized.slides = section.slides?.map((slide, index) => {
    const fallbackSlide = fallback.slides?.[index];
    const next = { ...slide };
    (Object.keys(slideTextLimits) as (keyof LandingHeroSlide)[]).forEach((key) => {
      const value = next[key];
      if (typeof value === "string") {
        const fallbackValue = fallbackSlide?.[key] as string | undefined;
        (next as Record<string, unknown>)[key] = truncateText(
          value,
          limitFromFallback(fallbackValue, slideTextLimits[key] ?? 120),
          fallbackValue
        );
      }
    });
    return next;
  });

  return normalized;
}

export function parseDateTimeInIST(dateStr?: string, timeStr?: string, isEnd = false): Date | null {
  const trimmedDate = dateStr?.trim();
  if (!trimmedDate) return null;

  let yyyy = "";
  let mm = "";
  let dd = "";

  const isoMatch = trimmedDate.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  const dmyMatch = trimmedDate.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);

  if (isoMatch) {
    yyyy = isoMatch[1];
    mm = isoMatch[2].padStart(2, "0");
    dd = isoMatch[3].padStart(2, "0");
  } else if (dmyMatch) {
    dd = dmyMatch[1].padStart(2, "0");
    mm = dmyMatch[2].padStart(2, "0");
    yyyy = dmyMatch[3];
  } else {
    const parsed = new Date(trimmedDate);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  const standardDate = `${yyyy}-${mm}-${dd}`;

  let hours = isEnd ? 23 : 0;
  let minutes = isEnd ? 59 : 0;
  let seconds = isEnd ? 59 : 0;

  if (timeStr && timeStr.trim()) {
    const time = timeStr.trim();
    const isPM = /pm/i.test(time);
    const isAM = /am/i.test(time);
    const cleanTime = time.replace(/[^\d:]/g, "");
    const parts = cleanTime.split(":");
    let h = parseInt(parts[0] || "0", 10);
    const m = parseInt(parts[1] || "0", 10);
    const s = parseInt(parts[2] || "0", 10);

    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;

    hours = isNaN(h) ? (isEnd ? 23 : 0) : h;
    minutes = isNaN(m) ? (isEnd ? 59 : 0) : m;
    seconds = isNaN(s) ? 0 : s;
  }

  const hhStr = String(hours).padStart(2, "0");
  const mmStr = String(minutes).padStart(2, "0");
  const ssStr = String(seconds).padStart(2, "0");

  const isoWithIST = `${standardDate}T${hhStr}:${mmStr}:${ssStr}+05:30`;
  const d = new Date(isoWithIST);
  return isNaN(d.getTime()) ? null : d;
}

export function getNowInIST(): {
  now: Date;
  hours: number;
  minutes: number;
  seconds: number;
  currentMinutes: number;
  weekday: string;
} {
  const now = new Date();
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    let hours = 0;
    let minutes = 0;
    let seconds = 0;
    let weekday = "Mon";

    for (const p of parts) {
      if (p.type === "hour") hours = parseInt(p.value, 10) % 24;
      if (p.type === "minute") minutes = parseInt(p.value, 10);
      if (p.type === "second") seconds = parseInt(p.value, 10);
      if (p.type === "weekday") weekday = p.value;
    }

    return {
      now,
      hours,
      minutes,
      seconds,
      currentMinutes: hours * 60 + minutes,
      weekday,
    };
  } catch {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(now.getTime() + istOffsetMs);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const hours = istDate.getUTCHours();
    const minutes = istDate.getUTCMinutes();
    const seconds = istDate.getUTCSeconds();
    return {
      now,
      hours,
      minutes,
      seconds,
      currentMinutes: hours * 60 + minutes,
      weekday: dayNames[istDate.getUTCDay()],
    };
  }
}

export function isBannerScheduleActive(schedule?: {
  enabled?: boolean;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  activeDays?: string[];
}): boolean {
  if (!schedule || !schedule.enabled) return false;

  const ist = getNowInIST();
  const now = ist.now;

  // Start date / time check in IST
  if (schedule.startDate && schedule.startDate.trim()) {
    const start = parseDateTimeInIST(schedule.startDate, schedule.startTime, false);
    if (start && now < start) return false;
  } else if (schedule.startTime && schedule.startTime.trim()) {
    const [sh, sm] = schedule.startTime.split(":").map(Number);
    if (!isNaN(sh) && !isNaN(sm)) {
      if (ist.currentMinutes < (sh * 60 + sm)) return false;
    }
  }

  // End date / time check in IST
  if (schedule.endDate && schedule.endDate.trim()) {
    const end = parseDateTimeInIST(schedule.endDate, schedule.endTime, true);
    if (end && now >= end) return false;
  } else if (schedule.endTime && schedule.endTime.trim()) {
    const cleanTime = schedule.endTime.replace(/[^\d:]/g, "");
    const parts = cleanTime.split(":");
    let eh = parseInt(parts[0] || "0", 10);
    const em = parseInt(parts[1] || "0", 10);
    if (/pm/i.test(schedule.endTime) && eh < 12) eh += 12;
    if (/am/i.test(schedule.endTime) && eh === 12) eh = 0;
    if (!isNaN(eh) && !isNaN(em)) {
      if (ist.currentMinutes >= (eh * 60 + em)) return false;
    }
  }

  // Day of week check in IST
  if (Array.isArray(schedule.activeDays) && schedule.activeDays.length > 0) {
    if (!schedule.activeDays.includes(ist.weekday)) return false;
  }

  return true;
}

export type ScheduleStatus = "active" | "upcoming" | "expired" | "disabled";

export function getScheduleStatus(schedule?: {
  enabled?: boolean;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  activeDays?: string[];
}): { status: ScheduleStatus; label: string; details: string; color: string; badgeBg: string } {
  if (!schedule || !schedule.enabled) {
    return {
      status: "disabled",
      label: "Disabled (Off)",
      details: "Scheduling is turned OFF. Old / default banner is active on the website.",
      color: "text-slate-600 bg-slate-100 border-slate-300",
      badgeBg: "bg-slate-400",
    };
  }

  const ist = getNowInIST();
  const now = ist.now;

  if (schedule.startDate && schedule.startDate.trim()) {
    const start = parseDateTimeInIST(schedule.startDate, schedule.startTime, false);
    if (start && now < start) {
      return {
        status: "upcoming",
        label: "Scheduled (Upcoming)",
        details: `Starts on ${schedule.startDate}${schedule.startTime ? " at " + schedule.startTime : ""} (IST). Until then, default banner will display.`,
        color: "text-amber-800 bg-amber-50 border-amber-300",
        badgeBg: "bg-amber-500",
      };
    }
  }

  if (schedule.endDate && schedule.endDate.trim()) {
    const end = parseDateTimeInIST(schedule.endDate, schedule.endTime, true);
    if (end && now >= end) {
      return {
        status: "expired",
        label: "Schedule Expired",
        details: `Ended on ${schedule.endDate}${schedule.endTime ? " at " + schedule.endTime : ""} (IST). Default banner is automatically displayed on the website.`,
        color: "text-rose-800 bg-rose-50 border-rose-300",
        badgeBg: "bg-rose-500",
      };
    }
  }

  if (Array.isArray(schedule.activeDays) && schedule.activeDays.length > 0) {
    if (!schedule.activeDays.includes(ist.weekday)) {
      return {
        status: "upcoming",
        label: `Inactive Today (${ist.weekday})`,
        details: `Only active on: ${schedule.activeDays.join(", ")}. Default banner is displayed today.`,
        color: "text-amber-800 bg-amber-50 border-amber-300",
        badgeBg: "bg-amber-500",
      };
    }
  }

  return {
    status: "active",
    label: "LIVE NOW ON WEBSITE",
    details: `This scheduled banner is currently LIVE on the frontend website${schedule.endDate ? ` until ${schedule.endDate}${schedule.endTime ? " " + schedule.endTime : ""}` : ""}.`,
    color: "text-emerald-800 bg-emerald-50 border-emerald-300",
    badgeBg: "bg-emerald-500 animate-pulse",
  };
}

export function mergeLandingSections(sections?: LandingSectionContent[]): LandingSectionContent[] {
  const merged = mergeLandingSectionsBase(sections);
  const savedFooter = sections?.find((s) => s.key === "footer");
  return merged.map((s) => (s.key === "footer" ? mergeFooterFields(s, savedFooter) : s));
}
