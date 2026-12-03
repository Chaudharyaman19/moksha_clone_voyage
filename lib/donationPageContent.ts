import { cf, type LandingSectionContent, type LandingSectionItem } from "./landingContent";

// Keep this CMS contract in sync with the admin and backend defaults. All copy is
// real text; the reference assets contain photographs only.
export const donationPageSections: LandingSectionContent[] = [
  {
    key: "donation-hero", name: "Donation Hero", enabled: true,
    eyebrow: "Support Moksha Sewa",
    title: "No one should face a\nfinal farewell alone.",
    description: "Your donation helps Moksha Sewa provide free last-rites support when a family cannot afford the arrangements or when no one is there to help. It can help cover transport, cremation arrangements and essential ritual materials.",
    image: "/assets/donation/hero-care.webp",
    buttonLabel: "Donate for Last Rites", buttonHref: "#choose-sewa",
    secondaryButtonLabel: "How donations help", secondaryButtonHref: "#choose-sewa",
  },
  {
    key: "donation-stats", name: "Donation Trust Strip", enabled: true,
    items: [
      { title: "A Namo Gange Trust initiative" },
      { title: "Donation receipt provided" },
      { title: "No cash donations" },
    ],
  },
  {
    key: "donation-causes", name: "Choose a Sewa — Main Packages", enabled: true,
    eyebrow: "Choose a Sewa", title: "Offer Sewa for a Sacred Farewell",
    description: "Help honour the departed with dignified last rites through Moksha Sewa.",
    items: [
      {
        title: "Terahvin Bhoj Sewa", value: "1100", icon: "annadan",
        image: "/assets/donation/terahvin-bhoj.webp",
        description: "Contribute towards the thirteenth-day meal.",
        features: ["Partial contribution", "Terahvin Bhoj support"],
        buttonLabel: "Choose Amount",
        subtitle: "Your {amount} helps provide the thirteenth-day meal for a family in need.",
      },
      {
        title: "Dah Sanskar Samagri Sewa", value: "2100", icon: "cremation", label: "MISSION NEED",
        image: "/assets/donation/dah-sanskar-samagri.webp",
        description: "Contribute towards essential cremation materials.",
        features: ["Partial contribution", "Essential samagri"],
        buttonLabel: "Choose Amount",
        subtitle: "Your {amount} helps provide essential cremation materials for a dignified farewell.",
      },
      {
        title: "Antim Yatra Sewa", value: "5100", icon: "ambulance",
        image: "/assets/donation/antim-yatra.webp",
        description: "Support ambulance or hearse van transport.",
        features: ["Transport contribution", "Final-journey vehicle support"],
        buttonLabel: "Choose Amount",
        subtitle: "Your {amount} helps arrange ambulance or hearse van transport for a final journey.",
      },
      {
        title: "Antim Sanskar Sewa", value: "11000", icon: "cremation",
        image: "/assets/donation/antim-sanskar.webp",
        description: "Sponsor one complete cremation for an unclaimed person.",
        features: ["Cremation ground arrangements", "Shroud and essential ritual materials", "After official authorisation"],
        buttonLabel: "Sponsor One Cremation",
        subtitle: "Your {amount} supports a dignified Hindu cremation for an unclaimed person after official authorisation.",
      },
    ],
  },
  {
    key: "donation-post-cremation", name: "Post-Cremation Sewa Packages", enabled: true,
    eyebrow: "Post-Cremation Sewa", title: "Honour the Departed with Sacred Rites",
    description: "Support rites for unclaimed individuals and families who cannot afford them.",
    items: [
      {
        title: "Asthi Sanchayan & Kalash Sewa", value: "0", icon: "general",
        image: "/assets/donation/asthi-sanchayan.webp",
        description: "Help collect the ashes with care and place them in a sacred kalash.",
        features: ["Ash collection", "Sacred kalash"], buttonLabel: "Choose Amount",
        subtitle: "Your {amount} helps collect the ashes with care and place them in a sacred kalash.",
      },
      {
        title: "Sacred Asthi Visarjan Sewa", value: "1100", icon: "general",
        image: "/assets/donation/asthi-visarjan.webp",
        description: "Help carry out the sacred immersion of ashes in the Ganga.",
        features: ["River immersion", "Prayers and guidance"], buttonLabel: "Choose Amount",
        subtitle: "Your {amount} supports the sacred immersion of ashes in the Ganga, with prayers and guidance.",
      },
      {
        title: "Terahvin & Shanti Paath Sewa", value: "5100", icon: "general",
        image: "/assets/donation/shanti-paath.webp",
        description: "Support the thirteenth-day prayers, havan and Brahmin Bhoj.",
        features: ["Shanti Paath and havan", "Brahmin Bhoj"], buttonLabel: "Choose Amount",
        subtitle: "Your {amount} supports thirteenth-day prayers, havan and Brahmin Bhoj for a family in need.",
      },
      {
        title: "Pind Daan & Tarpan Sewa", value: "3100", icon: "general",
        image: "/assets/donation/pind-daan.webp",
        description: "Help offer Pind Daan and Tarpan for those who have no one to perform these rites.",
        features: ["Pind Daan offerings", "Tarpan prayers"], buttonLabel: "Choose Amount",
        subtitle: "Your {amount} helps offer Pind Daan and Tarpan for those who have no one to perform these rites.",
      },
    ],
  },
  {
    key: "donation-contribution", name: "Sewa Amount Popup", enabled: true, fieldsOnly: true,
    fields: [
      cf("Amount popup", "title", "Heading", "Choose Your Sewa Contribution"),
      cf("Amount popup", "suggested", "Suggested amount label", "Suggested amount"),
      cf("Amount popup", "other", "Custom amount option", "Other amount"),
      cf("Amount popup", "any", "Package with no suggested price", "Any Amount"),
      cf("Amount popup", "placeholder", "Custom amount placeholder", "₹100 or more"),
      cf("Amount popup", "partial", "Partial contribution note", "A smaller donation helps towards the cost."),
      cf("Amount popup", "continue", "Continue button (use {amount})", "Continue with {amount}"),
      cf("Amount popup", "continueEmpty", "Continue button before entering amount", "Continue"),
      cf("Amount popup", "note", "Reassurance below button", "No payment is taken at this step."),
      cf("Amount popup", "minimum", "Amount validation message", "Please enter an amount of at least ₹100."),
      cf("Amount popup", "close", "Close button accessible label", "Close contribution selection"),
      cf("Package cards", "selected", "Selected package button", "Selected Sewa"),
    ],
  },
  {
    key: "donation-form", name: "Donation Form & Impact", enabled: true, fieldsOnly: true,
    fields: [
      cf("Form heading", "eyebrow", "Small heading", "Make a Donation"),
      cf("Form heading", "title", "Heading", "Your Support, Their Dignity"),
      cf("Selected package", "selected", "Selected sewa label", "Selected Sewa"),
      cf("Selected package", "change", "Change package button", "Change Sewa"),
      cf("Donation fields", "frequency", "Frequency label", "Donation Frequency"),
      cf("Donation fields", "once", "One-time option", "One-Time"),
      cf("Donation fields", "monthly", "Monthly option", "Monthly"),
      cf("Donation fields", "amount", "Amount label", "Donation Amount"),
      cf("Donation fields", "custom", "Custom amount label", "Custom Amount (Optional)"),
      cf("Donation fields", "customPlaceholder", "Custom amount placeholder", "₹100 or more"),
      cf("Donor details", "name", "Name label", "Full Name *"),
      cf("Donor details", "namePlaceholder", "Name placeholder", "Your full name"),
      cf("Donor details", "phone", "Phone label", "Mobile Number *"),
      cf("Donor details", "phonePlaceholder", "Phone placeholder", "Enter mobile number"),
      cf("Donor details", "email", "Email label", "Email Address (Optional)"),
      cf("Donor details", "emailPlaceholder", "Email placeholder", "you@example.com"),
      cf("Donor details", "pincode", "PIN code label", "PIN Code (Optional)"),
      cf("Donor details", "pincodePlaceholder", "PIN code placeholder", "Enter PIN code"),
      cf("Donor details", "pan", "PAN label", "PAN (Optional)"),
      cf("Donor details", "panPlaceholder", "PAN placeholder", "Enter PAN"),
      cf("Donor details", "dedication", "Dedication label", "Donate in Memory (Optional)"),
      cf("Donor details", "dedicationPlaceholder", "Dedication placeholder", "A loved one’s name"),
      cf("Payment", "anonymous", "Privacy checkbox", "Keep my name private in public acknowledgements"),
      cf("Payment", "submit", "Payment button", "Continue to Payment"),
      cf("Payment", "processing", "Processing button", "Processing…"),
      cf("Payment", "upi", "UPI button", "Donate via UPI"),
      cf("Payment", "upiHint", "UPI accessible help", "Choose UPI in the secure payment checkout"),
      cf("Impact card", "impactLabel", "Small heading", "Your Impact"),
      cf("Impact card", "impactTitle", "Full cremation heading", "One dignified final farewell"),
      cf("Impact card", "partialTitle", "Partial contribution heading", "Your contribution makes a difference"),
      cf("Impact card", "monthlySuffix", "Monthly contribution note", "This contribution will be made every month."),
      cf("Receipt & security", "receiptTitle", "Receipt title", "Donation Receipt"),
      cf("Receipt & security", "receiptDescription", "Receipt description", "Sent to your email after payment"),
      cf("Receipt & security", "securityTitle", "Security title", "Secure Payment"),
      cf("Receipt & security", "securityDescription", "Security description", "Review your details before paying"),
      cf("Closing photo", "image", "Photo", "/assets/donation/sewa-team.webp", { kind: "image" }),
      cf("Closing photo", "imageAlt", "Photo description", "Moksha Sewa volunteers helping with a dignified final farewell"),
      cf("Closing photo", "caption", "Caption", "A humanitarian initiative of Namo Gange Trust"),
      cf("Success popup", "successTitle", "Title", "Thank You for Your Generosity!"),
      cf("Success popup", "successMessage", "Message", "Your contribution has been received. A receipt has been emailed to you."),
    ],
  },
];

/** Explicit backend accounting categories. Post-cremation rites use the existing
 * general fund; the full selected sewa name is retained in donation narration. */
export type DonationCauseCode = "general" | "cremation" | "ambulance" | "annadan";
const codes: DonationCauseCode[] = ["general", "cremation", "ambulance", "annadan"];
export function donationCauseCode(item: LandingSectionItem): DonationCauseCode {
  for (const raw of [item.icon, item.href]) {
    const value = raw?.trim().toLowerCase().replace(/^.*[#/?=]/, "");
    if (codes.includes(value as DonationCauseCode)) return value as DonationCauseCode;
  }
  const words = `${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();
  if (/ambulance|hearse|transport|antim yatra/.test(words)) return "ambulance";
  if (/annadan|bhoj|food|meal|relief/.test(words)) return "annadan";
  if (/cremat|last[- ]?rites|sanskar|ritual material/.test(words)) return "cremation";
  return "general";
}
