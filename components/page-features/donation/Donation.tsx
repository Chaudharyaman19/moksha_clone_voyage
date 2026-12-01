"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { buildDonationNarration } from "@/lib/donationNarration";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import {
  FaFire,
  FaAmbulance,
  FaUtensils,
  FaChevronRight,
  FaChevronDown,
  FaCheckCircle,
  FaHandHoldingHeart,
  FaShieldAlt,
  FaMapMarkedAlt,
  FaHandsHelping,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaLinkedin,
  FaYoutube,
  FaHeart,
} from "@/lib/icons/fa";
import { MdVerified } from "react-icons/md";
import { PiFlowerLotus } from "@/lib/icons/pi";
import { api, ApiRequestError } from "@/lib/api";
import { openRazorpayCheckout, RazorpaySuccessResponse } from "@/lib/razorpay";
import { trackEvent } from "@/lib/analytics";
import SuccessPopup from "@/components/common/SuccessPopup";
import { imageOrFallback, textOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";

type Cause = {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  image: string;
  price: number;
  features: string[];
  badge?: string;
};

const CAUSES: Cause[] = [
  {
    id: "general",
    title: "Support a Final Journey",
    description: "Indicative contribution toward verified last-rites assistance and related programme needs.",
    icon: PiFlowerLotus,
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165250/moksha-sewa/assets/namo-gange/vol2.png",
    price: 1100,
    features: ["Case support", "Most needed", "Mission fund", "General support"],
  },
  {
    id: "cremation",
    title: "Last-Rites Assistance",
    description: "Indicative contribution toward essential ritual materials and case-based support.",
    icon: FaFire,
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165251/moksha-sewa/assets/namo-gange/vol3.png",
    price: 2100,
    badge: "MISSION NEED",
    features: ["Ritual support", "Guidance", "Materials", "Case care"],
  },
  {
    id: "ambulance",
    title: "Transport Support",
    description: "Indicative contribution toward ambulance or hearse-van coordination for verified cases.",
    icon: FaAmbulance,
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165253/moksha-sewa/assets/namo-gange/vol4.png",
    price: 5100,
    features: ["Readiness", "Transport care", "Helpline support", "Coordination"],
  },
  {
    id: "annadan",
    title: "Family Relief Support",
    description: "Indicative contribution toward food, water and basic relief where verified need exists.",
    icon: FaUtensils,
    image: "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165258/moksha-sewa/assets/namo-gange/vol5.png",
    price: 11000,
    features: ["Meal support", "Family relief", "Essentials", "Community care"],
  },
];

type CauseCode = "general" | "cremation" | "ambulance" | "annadan";
const CAUSE_CODES: CauseCode[] = ["general", "cremation", "ambulance", "annadan"];

/**
 * The donation cause code (what the backend files the money under) for a CMS cause card. The CMS
 * card has no dedicated code field, so: an exact code typed in its icon / label / href field wins,
 * then keywords in its title or description, then the default card at the same position, else
 * "general". Never derived from position alone, so reordering or adding cards cannot misfile money.
 */
function causeCodeFor(item: { title?: string; description?: string; icon?: string; label?: string; href?: string }, index: number): CauseCode {
  for (const raw of [item.icon, item.label, item.href]) {
    const v = raw?.trim().toLowerCase().replace(/^.*[#/?=]/, "");
    if (v && (CAUSE_CODES as string[]).includes(v)) return v as CauseCode;
  }
  const words = `${item.title ?? ""} ${item.description ?? ""}`.toLowerCase();
  if (/cremat|last[- ]?rites|antim|ritual|funeral|dah sanskar/.test(words)) return "cremation";
  if (/ambulance|hearse|transport|vehicle/.test(words)) return "ambulance";
  if (/annadan|anna ?daan|food|meal|relief|ration|water/.test(words)) return "annadan";
  if (/general|most needed|final journey|mission/.test(words)) return "general";
  return CAUSES[index]?.id as CauseCode | undefined ?? "general";
}

function Donation() {
  const heroSection = useWebsiteSection("donation-hero");
  const causesSection = useWebsiteSection("donation-causes");
  const taxBenefitSection = useWebsiteSection("donation-tax-benefit");

  const statsSection = useWebsiteSection("donation-stats");
  const faqSection = useWebsiteSection("donation-faq");

  const ICONS = [PiFlowerLotus, FaFire, FaAmbulance, FaUtensils];

  const activeStats = useMemo(() => {
    const rawItems = statsSection?.items?.length ? statsSection.items : [
      { value: "Verified", label: "Case Support" },
      { value: "Delhi NCR", label: "Launch Region" },
      { value: "Need-Based", label: "Relief Assistance" },
      { value: "Trust-Led", label: "Sewa Mission" },
    ];
    const statIcons = [FaHandHoldingHeart, FaMapMarkedAlt, FaUtensils, FaHandsHelping];
    return rawItems.map((item, i) => ({
      value: item.value || "N/A",
      label: item.label || "Metric",
      icon: statIcons[i % statIcons.length],
    }));
  }, [statsSection]);

  const activeFaqs = useMemo(() => {
    const rawItems = faqSection?.items?.length ? faqSection.items : [
      { title: "Will I receive a receipt for my donation?", description: "Yes. A donation receipt is generated for every contribution and emailed to you — please keep it for your records." },
      { title: "Is my contribution tax-exempt?", description: "Yes. All contributions made to Namo Gange Trust are eligible for tax exemption under Section 80G of the Income Tax Act." },
      { title: "How are the funds utilized?", description: "Your support goes directly toward the specific cause you select—whether for cremation rites, ambulance coordination, or essential relief." },
      { title: "Is my payment information secure?", description: "Yes. Payments are processed through encrypted, secure payment gateways — your card and bank details are never stored on our servers." },
      { title: "Can I set up a monthly donation?", description: "Yes — choose ‘Monthly’ while donating and our team will coordinate recurring contributions on your behalf." },
    ];
    return rawItems.map(item => ({ q: item.title || "", a: item.description || "" }));
  }, [faqSection]);

  const activeCauses = useMemo(() => {
    const rawItems = causesSection?.items?.length ? causesSection.items : CAUSES;
    return rawItems.map((item, i) => {
      const isFallback = "price" in item;
      return {
        // id selects the card (unique per card); code is the cause the donation is filed under.
        id: isFallback ? (item as Cause).id : `card-${i}`,
        code: isFallback ? ((item as Cause).id as CauseCode) : causeCodeFor(item, i),
        title: item.title || "",
        description: item.description || "",
        image: item.image || (isFallback ? (item as Cause).image : "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165250/moksha-sewa/assets/namo-gange/vol2.png"),
        icon: isFallback ? (item as Cause).icon : ICONS[i % ICONS.length],
        price: parseInt((item as any).value || (isFallback ? (item as Cause).price.toString() : "0"), 10),
        badge: (item as any).label || (isFallback ? (item as Cause).badge : undefined),
        features: item.features || (isFallback ? (item as Cause).features : []),
      };
    });
  }, [causesSection]);

  const [selectedCause, setSelectedCause] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    pincode: "",
    pan: "",
    dedication: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const activeCause = selectedCause
    ? activeCauses.find((c) => c.id === selectedCause) ?? null
    : null;
  const causeCode: CauseCode = activeCause?.code ?? "general";
  const effectiveAmount = customAmount ? Number(customAmount) : activeCause?.price ?? 0;
  const donationNarration = buildDonationNarration({
    causeTitle: activeCause?.title,
    amount: effectiveAmount,
    frequency,
    isCustomAmount: Boolean(customAmount),
  });
  const impactNote = (() => {
    if (!activeCause) {
      return "Choose a cause and an amount above to see how your donation helps.";
    }
    const title = (activeCause.title || "").toLowerCase();
    const id = (activeCause.id || "").toLowerCase();
    if (id === "general" || title.includes("general") || title.includes("final journey") || activeCause.price === 1100) {
      return "Supports the General Sewa Fund wherever verified help is needed most.";
    }
    if (id === "cremation" || title.includes("cremation") || title.includes("last-rites") || activeCause.price === 2100) {
      return "Supports essential last-rites assistance, samagri and coordination for eligible cases.";
    }
    if (id === "ambulance" || title.includes("ambulance") || title.includes("transport") || activeCause.price === 5100) {
      return "Supports transport coordination and emergency response readiness across the region.";
    }
    if (id === "annadan" || title.includes("relief") || title.includes("annadan") || title.includes("family") || activeCause.price === 11000) {
      return "Supports food, water and basic relief for verified grieving families in need.";
    }
    return activeCause.description || "Supports verified last-rites assistance and humanitarian relief for families in need.";
  })();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name } = e.target;
    let value = e.target.value;

    if (name === "name") {
      value = value.replace(/[^A-Za-z .'-]/g, "").slice(0, 60);
    } else if (name === "phone") {
      let digits = value.replace(/\D/g, "");
      if (digits.length > 10 && /^(?:\+?91)/.test(value.trim())) digits = digits.slice(-10);
      value = digits.slice(0, 10);
    } else if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
    } else if (name === "pan") {
      value = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 10);
    }

    setFormData({ ...formData, [name]: value });
  };

  const handlePackageSelect = (cause: any) => {
    setSelectedCause(cause.id);
    setCustomAmount("");

  };

  const handleCustomAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 7);
    setCustomAmount(value);
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", pincode: "", pan: "", dedication: "" });
    setSelectedCause(null);
    setCustomAmount("");
    setIsAnonymous(false);
  };

  const completeDonation = async (donationId: string, payment: RazorpaySuccessResponse) => {
    setIsSubmitting(true);
    try {
      await api.post("/donations/verify", { donationId, ...payment });
      trackEvent("donation_completed", {
        value: effectiveAmount,
        currency: "INR",
        service_name: causeCode,
        method: frequency,
      });
      setSubmitStatus({
        type: "success",
        message: "🙏 Thank you for your generosity. Your contribution has been received.",
      });
      setShowSuccessPopup(true);
      resetForm();
    } catch (err) {
      setSubmitStatus({
        type: "error",
        message:
          err instanceof ApiRequestError
            ? err.message
            : "Payment went through but verification failed — please contact us with your payment details.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCause) {
      setSubmitStatus({
        type: "error",
        message: "Please select a cause first, then enter your donation details.",
      });
      return;
    }

    if (!effectiveAmount || effectiveAmount < 50) {
      setSubmitStatus({
        type: "error",
        message: "Please select an amount or enter a custom amount of at least ₹50.",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: "" });

    try {
      const { donationId, order, subscriptionId, razorpayKeyId } = await api.post<{
        donationId: string;
        order?: { id: string; amount: number; currency: string };
        subscriptionId?: string;
        razorpayKeyId?: string;
      }>("/donations", {
        donorName: formData.name,
        donorEmail: formData.email,
        donorPhone: formData.phone,
        pincode: formData.pincode || undefined,
        pan: formData.pan || undefined,
        dedication: formData.dedication || undefined,
        isAnonymous,
        cause: causeCode,
        amount: effectiveAmount,
        frequency,
        narration: donationNarration,
      });

      setIsSubmitting(false);
      trackEvent("donation_started", {
        value: effectiveAmount,
        currency: "INR",
        service_name: causeCode,
        method: frequency,
      });

      await openRazorpayCheckout({
        key: razorpayKeyId ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
        amount: order?.amount,
        currency: order?.currency ?? "INR",
        order_id: order?.id,
        subscription_id: subscriptionId,
        name: "Moksha Sewa",
        description: `Donation — ${activeCause?.title || "General Support"}`,
        prefill: { name: formData.name, email: formData.email, contact: formData.phone },
        theme: { color: "#8B6A3E" },
        handler: (payment) => {
          void completeDonation(donationId, payment);
        },
        modal: {
          ondismiss: () => {
            trackEvent("donation_failed", { status: "dismissed", service_name: causeCode });
            setSubmitStatus({
              type: "error",
              message: "Payment was not completed. You can try again anytime.",
            });
          },
        },
      });
    } catch (err) {
      setIsSubmitting(false);
      setSubmitStatus({
        type: "error",
        message: err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.",
      });
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#E4D5BE] bg-[#FBF8F3] px-3 py-3 text-sm text-[#2C1810] placeholder:text-[#A8937E] transition-all focus:border-[#C9A574] focus:outline-none focus:ring-2 focus:ring-[#C9A574]/40";

  const labelClass =
    "mb-1 block text-[12px]! font-semibold uppercase tracking-[0.08em] text-[#4A3428]";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FBF8F3] text-[#2C1810]">
      <Topbar />
      <Navbar />

      <main className="[&_a]:text-[max(16px,1em)] [&_button]:text-[max(16px,1em)] [&_input]:text-[max(16px,1em)] [&_label]:text-[max(16px,1em)] [&_p]:text-[max(16px,1em)] [&_select]:text-[max(16px,1em)] [&_span]:text-[max(16px,1em)] [&_textarea]:text-[max(16px,1em)]">
        {/* ============ HERO ============ */}
        <section className="relative h-[600px] overflow-hidden bg-[#F4EDE3]">
          <div className="absolute inset-0">
            <Image
              src={imageOrFallback(heroSection?.image, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164932/moksha-sewa/hero-images/3.png")}
              alt="Moksha Sewa Donation"
              fill
              priority
              quality={100}
              sizes="100vw"
              className="scale-[1.02] object-cover"
            />
          </div>

          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(247,240,231,0.98) 0%, rgba(247,240,231,0.93) 24%, rgba(247,240,231,0.62) 42%, rgba(247,240,231,0.20) 60%, rgba(247,240,231,0.02) 76%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/8 via-transparent to-transparent" />

          {/* Devanagari watermark — "Daan" (donation) */}
          <div className="pointer-events-none absolute -left-6 top-1/2 hidden -translate-y-[58%] select-none font-sans text-[280px] leading-none text-[#8B6A3E]/[0.07] lg:block">
            दान
          </div>

          <div className="relative mx-auto flex h-full w-full max-w-7xl items-center px-4 sm:px-6 xl:px-0">
            <div className="max-w-[560px] translate-y-6 lg:translate-y-10">
              <div className="mb-4 inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8B6A3E] text-white">
                  <PiFlowerLotus className="h-4 w-4" />
                </span>
                <span className="text-[14px] font-semibold uppercase tracking-[0.3em] text-[#8B6A3E]">
                  {textOrFallback(heroSection?.eyebrow, "दान · A Namo Gange Trust Initiative", 50)}
                </span>
              </div>

              <h1 className="font-sans text-[26px] leading-[1.1] tracking-tight text-[#2C1810] sm:text-[38px] lg:text-[44px] max-w-[650px]">
                {textOrFallback(heroSection?.title, "Support a Final Journey", 100).split("\n").map((line, i) => (
                  <span key={i} className="block">{line}</span>
                ))}
              </h1>

              {/* diya flourish */}
              <div className="mt-4 flex items-center gap-2">
                <span className="h-[2px] w-12 bg-[#8B6A3E]" />
                <span className="h-2 w-2 rotate-45 border border-[#8B6A3E] bg-[#C9A574]" />
                <span className="h-px w-20 bg-gradient-to-r from-[#C9A574] to-transparent" />
              </div>

              <p className="mt-5 max-w-[460px] text-sm leading-6 text-[#4F3A2D] sm:text-[15px]">
                {textOrFallback(heroSection?.description, "Your contribution supports a humanitarian end-of-life mission for economically weaker families and legally authorised unclaimed cases.", 250)}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                {["Secure Payments", "Receipt Provided", "Verified Utilisation"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#5F4630]"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8B6A3E]/12">
                        <MdVerified className="h-3 w-3 text-[#8B6A3E]" />
                      </span>
                      {chip}
                    </span>
                  )
                )}
              </div>

              <a
                href="#donate-form"
                className="group mt-6 inline-flex items-center gap-2 rounded-lg bg-[#8B6A3E] px-5 py-2.5 text-[14px] font-semibold text-white shadow-md transition duration-300 hover:bg-[#73532F] hover:shadow-lg"
              >
                Donate Now
                <FaChevronRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* floating impact card — bottom right */}
          <div className="group absolute bottom-24 right-16 hidden items-center gap-3 rounded-2xl border border-white/40 bg-[#2C1810]/70 px-4 py-3 text-white shadow-[0_16px_40px_rgba(44,24,16,0.35)] backdrop-blur-md lg:flex lg:right-24 xl:right-32">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#C9A574] text-[#2C1810]">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C9A574]/50" />
              <FaHandHoldingHeart className="relative h-4 w-4" />
            </span>
            <span>
              <span className="block text-[14px] uppercase tracking-[0.2em] text-[#E8D2AC]">
                Together, So Far
              </span>
              <span className="block font-sans text-sm">A Namo Gange Trust Initiative</span>
            </span>
          </div>
        </section>

        {/* ============ QUICK STATS — dark bar overlapping hero ============ */}
        <section className="w-full bg-gradient-to-r from-[#8B6A3E] via-[#9C794C] to-[#8B6A3E] py-1 shadow-md border-b border-[#73532F]">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {activeStats.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`group/stat flex items-center justify-center gap-3 px-4 py-1.5 ${index > 0 ? "border-t border-white/20 sm:border-t-0 md:border-l" : ""
                    } ${index > 1 ? "sm:border-t sm:border-white/20 md:border-t-0" : ""}`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover/stat:scale-110 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2)]">
                    <Icon className="h-4 w-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div
                      className="truncate whitespace-nowrap text-[17px] font-medium leading-none text-white lg:text-[19px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]"
                      style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                    >
                      {item.value}
                    </div>
                    <div className="mt-1 whitespace-nowrap text-[16px] font-medium uppercase tracking-[0.08em] text-white/90">
                      {item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============ SUPPORT PACKAGES — exact package selector layout ============ */}
        <section className="relative overflow-hidden bg-[#FBF8F3] pb-3 pt-4 lg:pb-4 lg:pt-4">
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full border border-[#C9A574]/10" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-[#C9A574]/10" />

          <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 xl:px-0">
            <div className="mb-0 flex items-center justify-center gap-3 text-[16px] font-semibold uppercase tracking-[0.24em] text-[#8B6A3E]">
              <span className="h-px w-10 bg-[#C9A574]" />
              <span>{textOrFallback(causesSection?.eyebrow, "ॐ Where Your Donation Goes ॐ", 50)}</span>
              <span className="h-px w-10 bg-[#C9A574]" />
            </div>

            <h2 className="-mt-0.5 text-center font-sans text-[30px] leading-[1.02] text-[#2C1810] sm:text-[36px]">
              {textOrFallback(causesSection?.title, "Support a Final Journey", 100).split("Final Journey")[0]}
              {textOrFallback(causesSection?.title, "Support a Final Journey", 100).includes("Final Journey") && <span className="text-[#A36B2B]">Final Journey</span>}
            </h2>

            <p className="mx-auto mt-0 max-w-3xl text-center text-[13px] leading-5 text-[#6E5A4C] sm:text-[14px]">
              {textOrFallback(causesSection?.description, "Amounts are indicative contributions toward programme activities; actual utilisation may vary according to verified case requirements.", 250)}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 mt-5">
              {activeCauses.map((cause) => {
                const Icon = cause.icon;
                const isSelected = cause.id === selectedCause;

                return (
                  <button
                    key={cause.id}
                    type="button"
                    onClick={() => handlePackageSelect(cause)}
                    aria-pressed={isSelected}
                    className={`group relative overflow-visible rounded-[16px] border bg-[#FFFDF9] text-left shadow-[0_8px_20px_rgba(70,47,31,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(70,47,31,0.15)] ${isSelected
                      ? "border-[#B8792D] ring-2 ring-[#D9B681]/35"
                      : "border-[#E2C99F]"
                      }`}
                  >
                    {cause.badge && (
                      <span className="absolute left-1/2 top-0 z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#B8782D] via-[#D6A24F] to-[#B8782D] px-3 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-white shadow-md">
                        ★ {cause.badge} ★
                      </span>
                    )}

                    {/* package image */}
                    <div className="relative h-[205px] overflow-hidden rounded-t-[15px] sm:h-[215px]">
                      <Image
                        src={cause.image}
                        alt={cause.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/15 via-transparent to-transparent" />
                    </div>

                    {/* floating icon */}
                    <div className="absolute left-1/2 top-[205px] z-20 -translate-x-1/2 -translate-y-1/2 sm:top-[215px]">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D7A44E] bg-[#FFF8E9] text-[#B77325] shadow-[0_4px_12px_rgba(109,66,29,0.16)]">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="flex min-h-[205px] flex-col px-3 pb-2.5 pt-6">
                      <h3 className="text-center font-sans text-[16px] font-semibold leading-tight text-[#2C1810]">
                        {cause.title}
                      </h3>

                      {/* price */}
                      <div className="mt-0.5 flex items-center justify-center gap-1.5">
                        <span className="h-px w-7 bg-[#C78C3B]/70" />
                        <span className="font-sans text-[20px] font-semibold leading-none text-[#B5742A]">
                          ₹ {cause.price.toLocaleString("en-IN")}
                        </span>
                        <span className="h-px w-7 bg-[#C78C3B]/70" />
                      </div>

                      <p className="mx-auto mt-1 min-h-[32px] max-w-[285px] text-center text-[10px] leading-3.5 text-[#5F5046] sm:text-[11px]">
                        {cause.description}
                      </p>

                      <div className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1">
                        {cause.features.map((feature) => (
                          <span
                            key={feature}
                            className="inline-flex items-center gap-1 text-[9.5px] font-medium leading-3.5 text-[#5F5046] sm:text-[10px]"
                          >
                            <FaCheckCircle className="h-2.5 w-2.5 shrink-0 text-[#D18A24]" />
                            {feature}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto pt-1.5">
                        <div
                          className={`flex h-[34px] w-full items-center justify-center gap-1.5 rounded-lg border text-[12px] font-semibold transition ${isSelected
                            ? "border-[#B56C20] bg-gradient-to-r from-[#A75A1D] via-[#C67F2B] to-[#A75A1D] text-white shadow-md"
                            : "border-[#D9A35A] bg-[#FFFDF9] text-[#9A5B24] group-hover:bg-[#FFF5E7]"
                            }`}
                        >
                          <Icon className="h-4 w-4" />
                          {isSelected ? "Selected Amount" : "Choose Amount"}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ FORM + IMPACT ============ */}
        <section id="donate-form" className="pb-6 lg:pb-8">
          <div className="mx-auto grid w-full max-w-7xl gap-2 px-4 sm:px-6 xl:px-0 lg:grid-cols-2">
            {/* -------- form card -------- */}
            <div className="relative overflow-hidden rounded-2xl border border-[#E6D6BF] bg-white p-6 shadow-[0_16px_42px_rgba(73,49,31,0.08)]">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#C9A574] to-transparent" />

              <div className="mb-4 mt-[128px] sm:mt-0">
                <div className="flex items-center gap-2 font-semibold uppercase tracking-[0.2em] text-[#8B6A3E]">
                  <span className="text-[13px]!">Make a Donation</span>
                  <span className="h-px w-7 bg-[#C9A574]" />
                </div>
                <h3 className="mt-2 font-sans text-xl text-[#2C1810]">
                  Your Support, <span className=" text-[#8B6A3E]">Their Dignity</span>
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {activeCause ? (
                    <>
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D6BF] bg-[#FBF8F3] px-2.5 py-1 text-[13px]! font-semibold text-[#8B6A3E]">
                        <activeCause.icon className="h-3 w-3" />
                        Selected: {activeCause.title}
                      </div>
                      <div className="inline-flex items-center rounded-full bg-[#8B6A3E] px-3 py-1 text-[13px]! font-semibold text-white">
                        ₹{activeCause.price.toLocaleString("en-IN")}
                      </div>
                    </>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#D9C3A5] bg-[#FBF8F3] px-2.5 py-1 text-[13px]! font-medium text-[#8A7460]">
                      <PiFlowerLotus className="h-3 w-3" />
                      No cause selected yet — pick one above
                    </div>
                  )}
                </div>
              </div>

              {/* Floating QR Code */}
              <div className="absolute right-4 top-2 h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-[#E6D6BF] shadow-sm">
                <Image
                  src="https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165346/moksha-sewa/assets/qr.jpg"
                  alt="Donate QR"
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* frequency toggle */}
                <div>
                  <label className={labelClass}>Donation Frequency</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["once", "monthly"] as const).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => setFrequency(freq)}
                        className={`rounded-lg border px-3 py-2.5 text-[13px]! font-semibold transition-all ${frequency === freq
                          ? "border-[#8B6A3E] bg-[#8B6A3E] text-white shadow-md"
                          : "border-[#E4D5BE] bg-[#FBF8F3] text-[#5F4630] hover:border-[#C9A574]"
                          }`}
                      >
                        {freq === "once" ? "One-Time" : "Monthly"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* selected package price */}
                <div>
                  <label className={labelClass}>Donation Amount</label>
                  <div className="flex min-h-[48px] items-center justify-between rounded-lg border border-[#D7B98C] bg-[#FBF8F3] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      {activeCause ? (
                        <activeCause.icon className="h-4 w-4 text-[#8B6A3E]" />
                      ) : (
                        <PiFlowerLotus className="h-4 w-4 text-[#A8937E]" />
                      )}
                      <span className={`text-[13px]! font-semibold ${activeCause ? "text-[#4A3428]" : "text-[#A8937E]"}`}>
                        {activeCause ? activeCause.title : "No cause selected"}
                      </span>
                    </div>
                    <span className="font-sans text-[18px] font-semibold text-[#8B6A3E]">
                      {activeCause ? `₹${activeCause.price.toLocaleString("en-IN")}` : "—"}
                    </span>
                  </div>

                  <div className="mt-2">
                    <label className={labelClass}>Custom Amount (optional)</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#A8937E]">
                        ₹
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={customAmount}
                        onChange={handleCustomAmount}
                        placeholder={
                          activeCause
                            ? `Enter amount or use ₹${activeCause.price.toLocaleString("en-IN")}`
                            : "Enter amount (₹50 or more)"
                        }
                        className={`${inputClass} pl-7`}
                      />
                    </div>
                    <p className="mt-1 text-[11px]! text-[#8A7460]">
                      {activeCause
                        ? "Leave blank to donate the selected suggested amount."
                        : "Select a cause above, or just type an amount here."}
                    </p>
                  </div>

                  {/* Dynamic Donation Narration */}
                  <div className="mt-3 rounded-xl border border-[#E5D5C3] bg-[#FFF8F0] p-3">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px]! font-bold uppercase tracking-wider text-[#8F5A21]">
                        Donation Narration
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#F3E5D5] px-2 py-0.5 text-[11px]! font-semibold text-[#59391F]">
                          {frequency === "monthly" ? "Monthly" : "One-Time"}
                        </span>
                        {effectiveAmount > 0 && (
                          <span className="rounded-full bg-[#A36B2B] px-2 py-0.5 text-[11px]! font-semibold text-white">
                            ₹{effectiveAmount.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-[13px]! leading-relaxed text-[#3B2A20]">
                      {donationNarration}
                    </p>
                  </div>
                </div>

                {/* donor details */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      pattern="[A-Za-z .'\-]{2,}"
                      title="Name should contain only letters"
                      autoComplete="name"
                      className={inputClass}
                      placeholder="Your name"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[6-9][0-9]{9}"
                      title="Enter a valid 10-digit mobile number"
                      autoComplete="tel-national"
                      className={inputClass}
                      placeholder="98765 43210"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>Pincode</label>
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      inputMode="numeric"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      title="Enter a valid 6-digit pincode"
                      autoComplete="postal-code"
                      className={inputClass}
                      placeholder="201007"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      autoComplete="email"
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>PAN (optional, for receipt)</label>
                    <input
                      type="text"
                      name="pan"
                      value={formData.pan}
                      onChange={handleChange}
                      maxLength={10}
                      pattern="[A-Z]{5}[0-9]{4}[A-Z]"
                      title="Enter a valid PAN (e.g. ABCDE1234F)"
                      autoCapitalize="characters"
                      autoComplete="off"
                      className={inputClass}
                      placeholder="ABCDE1234F"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClass}>Donate in Memory </label>
                    <input
                      type="text"
                      name="dedication"
                      value={formData.dedication}
                      onChange={handleChange}
                      maxLength={60}
                      className={inputClass}
                      placeholder="A loved one's name"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-[13px]! text-[#5F4630]">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E4D5BE] text-[#8B6A3E] focus:ring-[#C9A574]/40"
                  />
                  Keep my donation anonymous
                </label>

                {submitStatus.type && (
                  <div
                    className={`rounded-lg border p-3 text-sm font-medium ${submitStatus.type === "success"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-700"
                      }`}
                  >
                    {submitStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B6A3E] px-4 py-3 text-[13px]! font-semibold text-white shadow-md transition-all duration-300 hover:bg-[#73532F] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FaHandHoldingHeart className="transition-transform duration-300 group-hover:scale-110" />
                      {`Donate${effectiveAmount > 0 ? ` ₹${effectiveAmount.toLocaleString("en-IN")}` : ""} ${frequency === "monthly" ? "Monthly" : "Now"}`}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* -------- right column -------- */}
            <div className="flex h-full flex-col gap-1.5">
              {/* impact — dark card */}
              <div className="relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-b from-[#3B2B21] to-[#2C1810] p-4 text-white shadow-[0_18px_48px_rgba(44,24,16,0.3)] sm:p-5">
                <span className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-[#C9A574] via-[#D9B681] to-[#C9A574]" />
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#C9A574]/15" />

                <div className="flex items-start gap-3">
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A574] text-[#2C1810]">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C9A574]/40" />
                    <FaHandHoldingHeart className="relative h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#D9B681]">
                      Your Impact
                    </div>
                    <h4 className="mt-1 font-sans text-lg">
                      {effectiveAmount > 0 ? (
                        <>
                          <span className=" text-[#D9B681]">
                            ₹{effectiveAmount.toLocaleString("en-IN")}
                          </span>{" "}
                          {frequency === "monthly" ? "every month" : "today"}
                        </>
                      ) : (
                        "Choose an amount to see your impact"
                      )}
                    </h4>
                    <p className="mt-1 text-[13px]! leading-5 text-[#E8D2AC]">{impactNote}</p>
                  </div>
                </div>
              </div>

              {/* unified trust & info block */}
              <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E6D6BF] bg-white shadow-sm">
                <div className="p-4 sm:p-5 space-y-3">
                  {/* Tax & Security — single row */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8B6A3E]/10 font-sans text-[13px]! font-semibold text-[#8B6A3E]">
                        80G
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[12px]! font-semibold uppercase tracking-[0.1em] text-[#8A7460]">
                          {textOrFallback(taxBenefitSection?.eyebrow, "Tax Benefits", 50)}
                        </span>
                        <span className="mt-0.5 block text-[13px]! font-semibold leading-snug text-[#2C1810]">
                          {textOrFallback(taxBenefitSection?.title, "Save Tax While Serving Humanity", 60)}
                        </span>
                        <span className="mt-0.5 block text-[12px]! leading-snug text-[#6B584B]">
                          {textOrFallback(taxBenefitSection?.subtitle, "Subject to applicable 80G approval.", 100)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8B6A3E]/10 text-[#8B6A3E]">
                        <FaShieldAlt className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[12px]! font-semibold uppercase tracking-[0.1em] text-[#8A7460]">
                          {textOrFallback(taxBenefitSection?.items?.[0]?.title, "Secure Payment", 50)}
                        </span>
                        <span className="mt-0.5 block text-[13px]! leading-snug text-[#2C1810]">
                          {textOrFallback(taxBenefitSection?.items?.[0]?.description, "100% encrypted & safe.", 100)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="h-px w-full bg-[#E6D6BF]" />

                  {/* transparency & reassurance note */}
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8B6A3E] text-white mt-0.5">
                      <PiFlowerLotus className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-[13px]! leading-[1.45] text-[#5F4A3D]">
                      {textOrFallback(taxBenefitSection?.description, "Daan se badhkar koi punya nahi.\nMoksha Sewa is an initiative of Namo Gange Trust. Donations are used for verified programme requirements.", 300).split('\n').map((line, i) => (
                        <span key={i} className={i === 0 ? "font-sans text-[13px]! text-[#8B6A3E]" : ""}>
                          {line}
                          {i === 0 && <br />}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="h-px w-full bg-[#E6D6BF]" />

                  {/* Prefer Another Way */}
                  <div>
                    <p className="text-[14px] leading-5 text-[#7A685B]">
                      Have questions about corporate giving, or want to volunteer instead?
                    </p>
                    <Link
                      href="/contact"
                      className="group mt-1.5 inline-flex items-center gap-1 text-[14px] font-semibold text-[#8B6A3E] hover:underline"
                    >
                      Get in Touch
                      <FaChevronRight className="h-2 w-2 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* closing image — grows to bottom-align both cards; swaps with the selected cause */}
              <div className="relative min-h-[280px] w-full flex-1 overflow-hidden rounded-2xl border border-[#E6D6BF] shadow-sm lg:min-h-[320px]">
                <Image
                  src={activeCause?.image ?? "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165259/moksha-sewa/assets/namo-gange/vol6.png"}
                  alt={activeCause?.title ? `${activeCause.title} support` : "Moksha Sewa team helping community"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============ FAQ ============ */}
        <section className="border-t border-[#E9DCCB] bg-[#FBF7F0] py-8 lg:py-10">
          <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 xl:px-0">
            <div className="text-center">
              <h2 className="font-sans text-[28px] font-semibold leading-tight text-[#2C1810] sm:text-[34px]">
                {textOrFallback(faqSection?.title, "Frequently Asked Questions", 100)}
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#4F3A2D] sm:text-[15px]">
                {textOrFallback(faqSection?.description, "Find quick answers regarding receipts, tax benefits, security, and fund utilisation.", 300)}
              </p>
            </div>

            <div className="mt-6 divide-y divide-[#E8DED2] border-y border-[#E8DED2]">
              {activeFaqs.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.q} className="bg-white/25">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-5 px-3 py-3 text-left sm:min-h-[56px] sm:px-4"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm font-semibold text-[#2C1810] sm:text-[15px]">
                        {item.q}
                      </span>
                      <FaChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-[#8B6A3E] transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                          }`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-3 pb-4 text-[14px] leading-5 text-[#6B584B] sm:px-4 sm:text-[15px]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <SuccessPopup
        open={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
        title="Thank You for Your Generosity!"
        message="Your contribution has been received. A receipt has been emailed to you."
      />
    </div>
  );
}

export default Donation;
