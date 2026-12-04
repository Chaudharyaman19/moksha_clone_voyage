"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Image as ImageIcon,
  Mail,
  Mic,
  MonitorPlay,
  X,
  type LucideIcon,
} from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { ApiRequestError } from "@/lib/api";
import { websiteSubmissionsApi } from "@/lib/websiteSubmissionsApi";
import { MEDIA_IMAGES } from "./mediaData";

interface IncludeGuideItem {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

const WHAT_TO_INCLUDE_ITEMS: IncludeGuideItem[] = [
  {
    id: "interview",
    icon: Mic,
    title: "Interview or Comment",
    description: "Share the story angle, interview format and preferred date.",
  },
  {
    id: "logos",
    icon: ImageIcon,
    title: "Logos or Photos",
    description: "Specify the assets you need and where they will appear.",
  },
  {
    id: "factsheet",
    icon: FileText,
    title: "Fact Sheet or Service Information",
    description: "List the topics or services you want us to clarify.",
  },
  {
    id: "coverage",
    icon: MonitorPlay,
    title: "Published Coverage",
    description: "Include the original link, outlet and publication date.",
  },
];

const NEXT_STEPS = [
  "We review your enquiry.",
  "We may ask for more details.",
  "We follow up by email or phone.",
];

const ENQUIRY_TYPES = [
  "Interview Request",
  "Press Statement / Comment",
  "Logos & Photos",
  "Fact Sheet / Service Information",
  "Published Coverage",
  "Documentary / Feature",
];

const BRAND_INITIATIVES = ["Moksha Sewa", "Namo Gange Trust"];

/** Where the media team answers (also the mailto on this page) */
const MEDIA_EMAIL = "info@mokshasewa.org";

const COVERAGE_MEDIUMS = [
  "Print, TV, radio, digital or social",
  "Print Newspaper / Magazine",
  "Television / Broadcast",
  "Digital / Online News",
  "Radio / Podcast",
  "Social Media / Reels",
];

const CONTACT_METHODS = ["Email or phone", "Email only", "Phone call", "WhatsApp"];

const INPUT_CLASS =
  "mt-1 h-[36px] w-full rounded-[6px] border border-[#AEBCCE] bg-white px-3 text-[13px] font-medium text-[#08244D] placeholder:text-[#526580] outline-none transition focus:border-[#08244D] focus:ring-1 focus:ring-[#08244D]/20";

const SELECT_CLASS =
  "mt-1 h-[36px] w-full cursor-pointer appearance-none rounded-[6px] border border-[#AEBCCE] bg-white pl-3 pr-8 text-[13px] font-medium text-[#08244D] outline-none transition focus:border-[#08244D] focus:ring-1 focus:ring-[#08244D]/20";

const INITIAL_FORM = {
  fullName: "",
  role: "",
  organisation: "",
  workEmail: "",
  phone: "",
  preferredContact: CONTACT_METHODS[0],
  enquiryType: "",
  brandInitiative: BRAND_INITIATIVES[0],
  topicHeadline: "",
  coverageMedium: COVERAGE_MEDIUMS[0],
  responseDeadline: "",
  plannedDate: "",
  publishedLink: "",
  requestDetails: "",
  consent: false,
};

type FormState = typeof INITIAL_FORM;
type FieldKey = "fullName" | "role" | "organisation" | "workEmail" | "phone" | "enquiryType" | "topicHeadline" | "responseDeadline" | "publishedLink" | "requestDetails";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const FIX_FIELDS = "Please correct the highlighted fields.";
const PHONE_RE = /^[6-9]\d{9}$/;
const digits = (v: string) => v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

/** What is wrong with each field (empty: nothing) */
function validateForm(form: FormState): Partial<Record<FieldKey, string>> {
  const e: Partial<Record<FieldKey, string>> = {};
  const name = form.fullName.trim();
  if (name.length < 2) e.fullName = "Enter your full name.";
  else if (name.length > 120) e.fullName = "Keep the name under 120 characters.";
  else if (!/^[\p{L}\p{M} .'-]+$/u.test(name)) e.fullName = "Use letters only in the name.";
  const role = form.role.trim();
  if (role.length < 2) e.role = "Enter your role or designation.";
  else if (role.length > 120) e.role = "Keep the role under 120 characters.";
  const org = form.organisation.trim();
  if (org.length < 2) e.organisation = "Enter your organisation or outlet.";
  else if (org.length > 180) e.organisation = "Keep the organisation under 180 characters.";
  const email = form.workEmail.trim();
  if (!email) e.workEmail = "Enter your work email.";
  else if (!EMAIL_RE.test(email) || email.length > 160) e.workEmail = "Enter a valid email address.";
  if (!form.phone.trim()) e.phone = "Enter your mobile number.";
  else if (!PHONE_RE.test(digits(form.phone))) e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!form.enquiryType) e.enquiryType = "Select an enquiry type.";
  const topic = form.topicHeadline.trim();
  if (topic.length < 3) e.topicHeadline = "Enter the topic or working headline.";
  else if (topic.length > 150) e.topicHeadline = "Keep the topic under 150 characters.";
  if (form.responseDeadline.trim().length > 100) e.responseDeadline = "Keep the deadline under 100 characters.";
  const link = form.publishedLink.trim();
  if (link) {
    let ok = false;
    try {
      const u = new URL(link);
      ok = (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
    } catch {
      ok = false;
    }
    if (!ok) e.publishedLink = "Enter a full link starting with https://";
    else if (link.length > 500) e.publishedLink = "Keep the link under 500 characters.";
  }
  const details = form.requestDetails.trim();
  if (details.length < 10) e.requestDetails = "Tell us a little more (at least 10 characters).";
  else if (details.length > 2500) e.requestDetails = "Keep the details under 2,500 characters.";
  return e;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} role="alert" className="mt-1 block text-[11.5px] font-semibold text-[#B42318]">
      {message}
    </span>
  );
}

function SectionRuleHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="shrink-0 text-[18px] font-extrabold text-[#08244D] sm:text-[19px]">{title}</h2>
      <span aria-hidden className="h-px flex-1 bg-[#BFCBDA]" />
    </div>
  );
}

export default function MediaEnquiriesPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [dateInputType, setDateInputType] = useState<"text" | "date">("text");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [tried, setTried] = useState(false);
  const errors = validateForm(form);
  const errorOf = (key: FieldKey) => (tried || touched[key] ? errors[key] : undefined);
  const touch = (key: FieldKey) => setTouched((prev) => ({ ...prev, [key]: true }));
  /** aria wiring and the red border for a field with an error */
  const fieldProps = (key: FieldKey) => ({
    onBlur: () => touch(key),
    "aria-invalid": Boolean(errorOf(key)),
    "aria-describedby": errorOf(key) ? `err-${key}` : undefined,
  });
  const invalidClass = (key: FieldKey) => (errorOf(key) ? " !border-[#B42318]" : "");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const formSectionRef = useRef<HTMLElement>(null);
  const fullNameInputRef = useRef<HTMLInputElement>(null);

  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => fullNameInputRef.current?.focus({ preventScroll: true }), 350);
  };

  // Saved in Admin → Enquiries (Partnership enquiries, interest "Press / media enquiry: …"); the reference is the
  // saved enquiry's own id, so the media team can find it
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || !form.consent) return;
    setTried(true);
    const first = (Object.keys(errors) as FieldKey[])[0];
    if (first) {
      setSubmitError(FIX_FIELDS);
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    const phone = digits(form.phone);
    setSubmitting(true);
    setSubmitError("");
    const details = [
      `Enquiry type: ${form.enquiryType}`,
      `Brand / initiative: ${form.brandInitiative}`,
      `Topic / working headline: ${form.topicHeadline}`,
      `Preferred contact: ${form.preferredContact}`,
      form.coverageMedium && form.coverageMedium !== COVERAGE_MEDIUMS[0] ? `Coverage medium: ${form.coverageMedium}` : "",
      form.responseDeadline ? `Response deadline: ${form.responseDeadline}` : "",
      form.plannedDate ? `Planned publication / air date: ${form.plannedDate}` : "",
      form.publishedLink ? `Published link: ${form.publishedLink}` : "",
      "",
      form.requestDetails.trim(),
    ]
      .filter((line, i, all) => line !== "" || (i > 0 && all[i - 1] !== ""))
      .join("\n");
    try {
      const saved = await websiteSubmissionsApi.partnership({
        name: form.fullName.trim(),
        phone,
        email: form.workEmail.trim(),
        organization: form.organisation.trim(),
        designation: form.role.trim(),
        interest: `Press / media enquiry: ${form.enquiryType}`,
        message: details.slice(0, 3000),
        consent: true,
      });
      setTouched({});
      setTried(false);
      setSubmittedRef(`ME-${String(saved?._id ?? "").slice(-6).toUpperCase() || "RECEIVED"}`);
      setCopiedRef(false);
    } catch (error) {
      setSubmitError(
        error instanceof ApiRequestError && error.message
          ? error.message
          : "Could not send your enquiry. Please try again, or email " + MEDIA_EMAIL + ".",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReference = async () => {
    if (!submittedRef) return;
    try {
      await navigator.clipboard.writeText(submittedRef);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      /* ignore clipboard denial */
    }
  };

  const handleCloseConfirmation = () => {
    setSubmittedRef(null);
    setForm(INITIAL_FORM);
    setDateInputType("text");
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-[#08244D]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ═══════════════════════════════════════════════════════
         * 1. HERO — PRESS & MEDIA ENQUIRIES
         * ═══════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden bg-[#02213F] text-white">
          <div className="relative aspect-[1380/530] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[60%] xl:w-[62%]">
            <Image
              src={MEDIA_IMAGES.enquiriesHero}
              alt="Studio microphone next to spiral notepad and gold-accented pen"
              fill
              priority
              quality={95}
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover object-right"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #02213F 0%, rgba(2,33,63,0.92) 9%, rgba(2,33,63,0.4) 24%, rgba(2,33,63,0) 40%)",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#02213F] to-transparent lg:hidden"
            />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-8 pt-6 sm:px-8 lg:min-h-[480px] lg:items-center lg:py-12 xl:min-h-[520px]">
            <div className="w-full max-w-[580px]">
              <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#E6BE6C] sm:text-[14.5px]">
                MEDIA CENTRE
              </p>
              <h1 className="mt-2 text-[36px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[46px] lg:text-[50px]">
                Press &amp; Media Enquiries
              </h1>
              <p className="mt-3 max-w-[520px] text-[16px] leading-[1.45] text-white/90 sm:text-[18px]">
                Interview requests, background information and media assets for Moksha Sewa.
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[6px] bg-[#F4C446] px-6 text-[16px] font-bold text-[#08244D] shadow-sm transition hover:brightness-105"
                >
                  Make an Enquiry <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
         * 2. SEND A MEDIA ENQUIRY FORM & WHAT TO INCLUDE SIDEBAR
         * ═══════════════════════════════════════════════════════ */}
        <section ref={formSectionRef} id="send-media-enquiry" className="scroll-mt-28 bg-white py-6 sm:py-8">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="grid items-start gap-7 lg:grid-cols-[1.58fr_1fr] xl:gap-8">
              {/* Left Form Column */}
              <form onSubmit={handleSubmit} noValidate className="min-w-0">
                <h2 className="text-[26px] font-extrabold leading-tight text-[#08244D] sm:text-[30px]">
                  Send a Media Enquiry
                </h2>
                <p className="mt-0.5 text-[14px] text-[#3F5370]">
                  Share enough detail for us to respond to your request.
                </p>

                {/* Group 1: Your Details */}
                <div className="mt-4">
                  <SectionRuleHeading title="Your Details" />

                  <div className="mt-2.5 grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Full Name
                      <input
                        ref={fullNameInputRef}
                        type="text"
                        required
                        value={form.fullName}
                        id="field-fullName"
                        {...fieldProps("fullName")}
                        onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("fullName")}`}
                      />
                      <FieldError id="err-fullName" message={errorOf("fullName")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Role / Designation
                      <input
                        type="text"
                        required
                        value={form.role}
                        id="field-role"
                        {...fieldProps("role")}
                        onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("role")}`}
                      />
                      <FieldError id="err-role" message={errorOf("role")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Organisation / Outlet
                      <input
                        type="text"
                        required
                        value={form.organisation}
                        id="field-organisation"
                        {...fieldProps("organisation")}
                        onChange={(event) => setForm((prev) => ({ ...prev, organisation: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("organisation")}`}
                      />
                      <FieldError id="err-organisation" message={errorOf("organisation")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Work Email
                      <input
                        type="email"
                        required
                        value={form.workEmail}
                        id="field-workEmail"
                        {...fieldProps("workEmail")}
                        onChange={(event) => setForm((prev) => ({ ...prev, workEmail: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("workEmail")}`}
                      />
                      <FieldError id="err-workEmail" message={errorOf("workEmail")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Mobile Number
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        maxLength={16}
                        placeholder="10-digit mobile number"
                        value={form.phone}
                        id="field-phone"
                        {...fieldProps("phone")}
                        onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("phone")}`}
                      />
                      <FieldError id="err-phone" message={errorOf("phone")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Preferred Contact Method
                      <div className="relative">
                        <select
                          value={form.preferredContact}
                          onChange={(event) => setForm((prev) => ({ ...prev, preferredContact: event.target.value }))}
                          className={SELECT_CLASS}
                        >
                          {CONTACT_METHODS.map((method) => (
                            <option key={method} value={method}>
                              {method}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute right-3 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-[#08244D]"
                        />
                      </div>
                    </label>
                  </div>
                </div>

                {/* Group 2: Enquiry Details */}
                <div className="mt-4">
                  <SectionRuleHeading title="Enquiry Details" />

                  <div className="mt-2.5 grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Enquiry Type
                      <div className="relative">
                        <select
                          required
                          value={form.enquiryType}
                          id="field-enquiryType"
                          {...fieldProps("enquiryType")}
                          onChange={(event) => setForm((prev) => ({ ...prev, enquiryType: event.target.value }))}
                          className={SELECT_CLASS}
                        >
                          <option value="" disabled>
                            Select enquiry type
                          </option>
                          {ENQUIRY_TYPES.map((typeOption) => (
                            <option key={typeOption} value={typeOption}>
                              {typeOption}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute right-3 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-[#08244D]"
                        />
                      </div>
                      <FieldError id="err-enquiryType" message={errorOf("enquiryType")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Brand / Initiative
                      <div className="relative">
                        <select
                          value={form.brandInitiative}
                          onChange={(event) => setForm((prev) => ({ ...prev, brandInitiative: event.target.value }))}
                          className={SELECT_CLASS}
                        >
                          {BRAND_INITIATIVES.map((brand) => (
                            <option key={brand} value={brand}>
                              {brand}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute right-3 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-[#08244D]"
                        />
                      </div>
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Topic / Working Headline
                      <input
                        type="text"
                        required
                        value={form.topicHeadline}
                        id="field-topicHeadline"
                        {...fieldProps("topicHeadline")}
                        onChange={(event) => setForm((prev) => ({ ...prev, topicHeadline: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("topicHeadline")}`}
                      />
                      <FieldError id="err-topicHeadline" message={errorOf("topicHeadline")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Coverage Medium (Optional)
                      <div className="relative">
                        <select
                          value={form.coverageMedium}
                          onChange={(event) => setForm((prev) => ({ ...prev, coverageMedium: event.target.value }))}
                          className={SELECT_CLASS}
                        >
                          {COVERAGE_MEDIUMS.map((medium) => (
                            <option key={medium} value={medium}>
                              {medium}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute right-3 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-[#08244D]"
                        />
                      </div>
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Response Deadline (Optional)
                      <input
                        type="text"
                        placeholder="Date, time and time zone"
                        value={form.responseDeadline}
                        id="field-responseDeadline"
                        {...fieldProps("responseDeadline")}
                        onChange={(event) => setForm((prev) => ({ ...prev, responseDeadline: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("responseDeadline")}`}
                      />
                      <FieldError id="err-responseDeadline" message={errorOf("responseDeadline")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Planned Publication / Air Date (Optional)
                      <div className="relative">
                        <Calendar
                          aria-hidden
                          className="pointer-events-none absolute left-3 top-1/2 mt-[2px] h-4 w-4 -translate-y-1/2 text-[#08244D]"
                        />
                        <input
                          type={form.plannedDate ? "date" : dateInputType}
                          placeholder="Select date"
                          value={form.plannedDate}
                          onFocus={() => setDateInputType("date")}
                          onBlur={() => {
                            if (!form.plannedDate) setDateInputType("text");
                          }}
                          onChange={(event) => setForm((prev) => ({ ...prev, plannedDate: event.target.value }))}
                          className="mt-1 h-[36px] w-full rounded-[6px] border border-[#AEBCCE] bg-white pl-9 pr-3 text-[13px] font-medium text-[#08244D] placeholder:text-[#526580] outline-none transition focus:border-[#08244D] focus:ring-1 focus:ring-[#08244D]/20"
                        />
                      </div>
                    </label>
                  </div>

                  <div className="mt-2.5 space-y-2.5">
                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Published Link (If Applicable)
                      <input
                        type="text"
                        placeholder="https://"
                        value={form.publishedLink}
                        id="field-publishedLink"
                        {...fieldProps("publishedLink")}
                        onChange={(event) => setForm((prev) => ({ ...prev, publishedLink: event.target.value }))}
                        className={`${INPUT_CLASS}${invalidClass("publishedLink")}`}
                      />
                      <FieldError id="err-publishedLink" message={errorOf("publishedLink")} />
                    </label>

                    <label className="block text-[13px] font-bold text-[#08244D]">
                      Request Details
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        maxLength={2500}
                        placeholder="Tell us what you need and how it will be used."
                        value={form.requestDetails}
                        id="field-requestDetails"
                        {...fieldProps("requestDetails")}
                        onChange={(event) => setForm((prev) => ({ ...prev, requestDetails: event.target.value }))}
                        className={`mt-1 w-full rounded-[6px] border border-[#AEBCCE] bg-white px-3 py-2 text-[13px] font-medium text-[#08244D] placeholder:text-[#526580] outline-none transition focus:border-[#08244D] focus:ring-1 focus:ring-[#08244D]/20${invalidClass("requestDetails")}`}
                      />
                      <FieldError id="err-requestDetails" message={errorOf("requestDetails")} />
                    </label>
                  </div>

                  <p className="mt-1 text-[11.5px] font-medium text-[#3F5370]">
                    Please do not include private family or case details.
                  </p>

                  <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-[12.5px] font-medium text-[#08244D]">
                    <input
                      type="checkbox"
                      required
                      checked={form.consent}
                      onChange={(event) => setForm((prev) => ({ ...prev, consent: event.target.checked }))}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#052340]"
                    />
                    <span>I agree that Moksha Sewa may contact me about this enquiry using the details above.</span>
                  </label>

                  {submitError && (submitError !== FIX_FIELDS || Object.keys(errors).length > 0) && (
                    <p role="alert" className="mt-2 text-[13px] font-semibold text-[#B42318]">
                      {submitError}
                    </p>
                  )}

                  <div className="mt-3.5">
                    <button
                      type="submit"
                      disabled={submitting || !form.consent}
                      title={form.consent ? undefined : "Tick the consent box to send"}
                      className="inline-flex h-[40px] items-center justify-center gap-2 rounded-[7px] bg-[#052340] px-6 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#0B325B] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? "Submitting..." : "Submit Enquiry"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </form>

              {/* Right Sidebar */}
              <aside className="rounded-[12px] border border-[#DCE4EE] bg-[#EEF2F7] p-5">
                <h2 className="text-[21px] font-extrabold text-[#08244D]">What to Include</h2>

                <div className="mt-1.5 divide-y divide-[#D6E0EB]">
                  {WHAT_TO_INCLUDE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.id} className="flex items-start gap-3 py-2.5">
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center text-[#08244D]">
                          <Icon className="h-[19px] w-[19px] stroke-[1.75]" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[14px] font-extrabold text-[#08244D]">{item.title}</h3>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-[#3F5370]">{item.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Media Contact */}
                <div className="mt-1.5 border-t border-[#D6E0EB] pt-3">
                  <h3 className="text-[19px] font-extrabold text-[#08244D]">Media Contact</h3>
                  <a
                    href={`mailto:${MEDIA_EMAIL}`}
                    className="mt-2 inline-flex items-center gap-2 text-[15px] font-extrabold text-[#08244D] hover:text-[#C7851B]"
                  >
                    <Mail className="h-[18px] w-[18px] shrink-0 text-[#D8A73A]" />
                    <span>{MEDIA_EMAIL}</span>
                  </a>
                  <p className="mt-1.5 text-[13px] text-[#3F5370]">
                    For service assistance, use{" "}
                    <Link
                      href="/request-help"
                      className="font-semibold text-[#08244D] underline underline-offset-2 hover:text-[#C7851B]"
                    >
                      Request a Service
                    </Link>
                    .
                  </p>
                </div>

                {/* What Happens Next Card */}
                <div className="mt-3.5 rounded-[10px] border border-[#ECD58E] bg-[#FDFBF2] p-3.5">
                  <h3 className="text-[17px] font-extrabold text-[#08244D]">What Happens Next</h3>
                  <ol className="mt-2.5 space-y-2">
                    {NEXT_STEPS.map((step, index) => (
                      <li key={step} className="flex items-center gap-2.5 text-[13px] font-bold text-[#08244D]">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#F4C446] text-[11.5px] font-extrabold text-[#08244D]">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </aside>
            </div>

            {/* Bottom Back Link */}
            <div className="mt-6 border-t border-[#C4D0DF] pt-4">
              <Link
                href="/media"
                className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#08244D] transition hover:text-[#C7851B]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Media Archive</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ═══════════════════════════════════════════════════════
       * MEDIA ENQUIRY SUBMITTED MODAL
       * ═══════════════════════════════════════════════════════ */}
      {submittedRef && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Media Enquiry Submitted"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#08244D]/55 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) handleCloseConfirmation();
          }}
        >
          <div className="relative w-full max-w-[460px] rounded-[14px] bg-white px-7 py-8 text-center shadow-2xl">
            <button
              type="button"
              onClick={handleCloseConfirmation}
              aria-label="Close submission confirmation"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-[#4B5F7A] transition hover:bg-[#EEF2F7] hover:text-[#08244D]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-[1.5px] border-[#F4C446] bg-[#FEF8E7] text-[#E0A724]">
              <Check className="h-7 w-7 stroke-[2.5]" />
            </div>

            <h2 className="mt-4 text-[24px] font-extrabold text-[#08244D]">Media Enquiry Submitted</h2>
            <p className="mt-1.5 text-[15px] text-[#3F5370]">Thank you. We&apos;ve received your media enquiry.</p>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-[10px] border border-[#F1D580] bg-[#FDF9EC] px-4 py-3 text-left">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-[#3F5370]">Enquiry Reference</p>
                <p className="text-[21px] font-extrabold tracking-tight text-[#08244D]">{submittedRef}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span aria-hidden className="h-9 w-px bg-[#E6D6A3]" />
                <button
                  type="button"
                  onClick={handleCopyReference}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[7px] border border-[#9DB0C8] bg-white px-3.5 text-[13.5px] font-bold text-[#08244D] shadow-sm transition hover:bg-[#F3F7FB]"
                >
                  {copiedRef ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="mt-4 text-[13.5px] font-medium text-[#3F5370]">Keep this number for follow-up.</p>

            <button
              type="button"
              onClick={handleCloseConfirmation}
              className="mt-4 inline-flex h-10 w-44 items-center justify-center rounded-[7px] bg-[#052340] text-[14.5px] font-bold text-white transition hover:bg-[#0B325B]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
