"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Amphora, ArrowRight, Check, FileText, Flame, HandHeart, ShieldCheck, Truck, Utensils, Waves, X } from "lucide-react";
import { PiFlowerLotus } from "@/lib/icons/pi";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import SuccessPopup from "@/components/common/SuccessPopup";
import { imageOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";
import { donationCauseCode, donationPageSections } from "@/lib/donationPageContent";
import type { LandingSectionContent, LandingSectionItem } from "@/lib/landingContent";
import { api, ApiRequestError } from "@/lib/api";
import { buildDonationNarration } from "@/lib/donationNarration";
import { openRazorpayCheckout, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { trackEvent } from "@/lib/analytics";

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const defaults = (key: string) => donationPageSections.find((section) => section.key === key)!;
const mainIcons = [Utensils, Flame, Truck, HandHeart];
const ritesIcons = [Amphora, Waves, Flame, PiFlowerLotus];

type SewaPackage = LandingSectionItem & {
  id: string; title: string; image: string; price: number;
  code: ReturnType<typeof donationCauseCode>;
  Icon: typeof Flame | typeof PiFlowerLotus;
};

const OTHER_PACKAGE: SewaPackage = {
  id: "other",
  title: "Other",
  image: "/assets/donation/sewa-team.webp",
  price: 0,
  code: "general",
  Icon: HandHeart,
  description: "Choose your donation amount to support Moksha Sewa.",
  subtitle: "Your {amount} supports dignified last-rites assistance.",
};

function packagesFor(section: LandingSectionContent, fallback: LandingSectionContent, post = false): SewaPackage[] {
  return (section.items?.length ? section.items : fallback.items ?? []).map((item, index) => ({
    ...item, id: `${fallback.key}-${index}`, title: item.title || fallback.items?.[index]?.title || "",
    image: imageOrFallback(item.image, fallback.items?.[index]?.image || ""), price: Math.max(0, Number(item.value) || 0),
    code: donationCauseCode(item), Icon: (post ? ritesIcons : mainIcons)[index % 4],
  }));
}

function AccentTitle({ text, accent }: { text: string; accent: string }) {
  const index = text.lastIndexOf(accent);
  return index < 0 ? <>{text}</> : <>{text.slice(0, index)}<em>{text.slice(index)}</em></>;
}

export default function Donation() {
  const hero = useWebsiteSection("donation-hero") ?? defaults("donation-hero");
  const trust = useWebsiteSection("donation-stats") ?? defaults("donation-stats");
  const causes = useWebsiteSection("donation-causes") ?? defaults("donation-causes");
  const rites = useWebsiteSection("donation-post-cremation") ?? defaults("donation-post-cremation");
  const contributionSection = useWebsiteSection("donation-contribution");
  const formSection = useWebsiteSection("donation-form");
  const formFields = useMemo(() => new Map([...(defaults("donation-form").fields ?? []), ...(formSection?.fields ?? [])].map((field) => [field.key, field.value])), [formSection]);
  const popupFields = useMemo(() => new Map([...(defaults("donation-contribution").fields ?? []), ...(contributionSection?.fields ?? [])].map((field) => [field.key, field.value])), [contributionSection]);
  const f = (key: string) => formFields.get(key) || "";
  const c = (key: string) => popupFields.get(key) || "";
  const mainPackages = packagesFor(causes, defaults("donation-causes"));
  const postPackages = packagesFor(rites, defaults("donation-post-cremation"), true);

  const [selected, setSelected] = useState<SewaPackage | null>(null);
  const [pending, setPending] = useState<SewaPackage | null>(null);
  const [amountMode, setAmountMode] = useState<"suggested" | "custom">("suggested");
  const [draftAmount, setDraftAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [customSelected, setCustomSelected] = useState(false);
  const [choosingPackage, setChoosingPackage] = useState(false);
  const [amountError, setAmountError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [anonymous, setAnonymous] = useState(false);
  const [donor, setDonor] = useState({ name: "", phone: "", email: "", pincode: "", pan: "", dedication: "" });
  const [busy, setBusy] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [success, setSuccess] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const formCard = useRef<HTMLElement>(null);
  const submitGuard = useRef(false);
  const amount = customSelected ? Number(customAmount) : selected?.price ?? 0;
  const panRequired = amount > 1100;
  const draftValue = amountMode === "suggested" ? pending?.price ?? 0 : Number(draftAmount);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (pending && !modal.open) modal.showModal();
    if (!pending && modal.open) modal.close();
    if (!pending) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [pending]);

  const openContribution = (sewa: SewaPackage) => {
    setChoosingPackage(false);
    setPending(sewa); setAmountMode(sewa.price ? "suggested" : "custom"); setDraftAmount(""); setAmountError("");
  };
  const openPackageChooser = () => {
    setChoosingPackage(true);
    setPending(selected);
    setAmountMode(customSelected ? "custom" : "suggested");
    setDraftAmount(customSelected ? customAmount : "");
    setAmountError("");
  };
  const choosePackage = (sewa: SewaPackage) => {
    setPending(sewa);
    setAmountMode(sewa.price ? "suggested" : "custom");
    setDraftAmount(sewa.id === selected?.id && customSelected ? customAmount : "");
    setAmountError("");
  };
  const continueContribution = (event: FormEvent) => {
    event.preventDefault();
    if (!pending || !Number.isFinite(draftValue) || draftValue < 50) { setAmountError(c("minimum")); return; }
    setSelected(pending); setCustomAmount(amountMode === "custom" ? draftAmount : "");
    setCustomSelected(amountMode === "custom");
    setPending(null); setShowForm(true); setStatus(null);
    requestAnimationFrame(() => formCard.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const updateDonor = (name: keyof typeof donor, value: string) => {
    if (name === "phone") value = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") value = value.replace(/\D/g, "").slice(0, 6);
    if (name === "pan") value = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 10);
    setDonor((previous) => ({ ...previous, [name]: value }));
  };

  const verifyPayment = async (donationId: string, payment: RazorpaySuccessResponse) => {
    setBusy(true);
    try {
      await api.post("/donations/verify", { donationId, ...payment });
      trackEvent("donation_completed", { value: amount, currency: "INR", service_name: selected?.code, method: frequency });
      setStatus({ type: "success", message: f("successMessage") }); setSuccess(true);
    } catch (error) {
      setStatus({ type: "error", message: error instanceof ApiRequestError ? error.message : "Payment verification failed. Please contact us with your payment details." });
    } finally { setBusy(false); setCheckoutOpen(false); submitGuard.current = false; }
  };
  const submitDonation = async (event: FormEvent) => {
    event.preventDefault();
    if (submitGuard.current) return;
    if (!selected || amount < 50 || !Number.isFinite(amount)) { setStatus({ type: "error", message: c("minimum") }); return; }
    if (panRequired && !donor.pan.trim()) {
      setStatus({ type: "error", message: "PAN is required for donations above ₹1,100." });
      return;
    }
    submitGuard.current = true; setBusy(true); setStatus(null);
    try {
      const result = await api.post<{ donationId: string; order?: { id: string; amount: number; currency: string }; subscriptionId?: string; razorpayKeyId?: string }>("/donations", {
        donorName: donor.name.trim(), donorEmail: donor.email.trim(), donorPhone: donor.phone,
        pincode: donor.pincode || undefined, pan: donor.pan || undefined, dedication: donor.dedication || undefined,
        isAnonymous: anonymous, cause: selected.code, amount, frequency,
        narration: buildDonationNarration({ causeTitle: selected.title, amount, frequency, isCustomAmount: Boolean(customAmount) }),
      });
      setCheckoutOpen(true);
      trackEvent("donation_started", { value: amount, currency: "INR", service_name: selected.code, method: frequency });
      await openRazorpayCheckout({
        key: result.razorpayKeyId ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "", amount: result.order?.amount,
        currency: result.order?.currency ?? "INR", order_id: result.order?.id, subscription_id: result.subscriptionId,
        name: "Moksha Sewa", description: `Donation — ${selected.title}`,
        prefill: { name: donor.name, email: donor.email, contact: donor.phone }, theme: { color: "#8B6336" },
        handler: (payment) => { void verifyPayment(result.donationId, payment); },
        modal: { ondismiss: () => {
          setCheckoutOpen(false); submitGuard.current = false;
          setStatus({ type: "error", message: "Payment was not completed. You can try again anytime." });
          trackEvent("donation_failed", { status: "dismissed", service_name: selected.code });
        } },
      });
    } catch (error) {
      setCheckoutOpen(false); submitGuard.current = false;
      setStatus({ type: "error", message: error instanceof ApiRequestError ? error.message : "Unable to open payment. Please try again." });
    } finally { setBusy(false); }
  };

  const renderPackages = (section: LandingSectionContent, packages: SewaPackage[], id: string, accent: string) => section.enabled === false ? null : (
    <section className="dn-packages" id={id} aria-labelledby={`${id}-title`}>
      <div className="dn-container"><div className="dn-sectionHeading">
        <div className="dn-eyebrow">{section.eyebrow}</div>
        <h2 id={`${id}-title`}><AccentTitle text={section.title || ""} accent={accent} /></h2><p>{section.description}</p>
      </div><div className="dn-packageGrid">{packages.map((sewa) => {
        const isSelected = (pending?.id ?? selected?.id) === sewa.id;
        return <article className={`dn-packageCard ${isSelected ? "dn-selectedCard" : ""}`} key={sewa.id}>
          {sewa.label && <div className="dn-badge">★ {sewa.label} ★</div>}
          <div className="dn-packageImage"><Image src={sewa.image} alt={sewa.title} fill quality={100} sizes="(max-width: 600px) 100vw, (max-width: 1023px) 50vw, 25vw" /></div>
          <div className="dn-packageBody"><div className="dn-packageIcon"><sewa.Icon aria-hidden="true" /></div>
            <h3>{sewa.title}</h3><div className="dn-price">{sewa.price ? money(sewa.price) : c("any")}</div>
            <p className="dn-packageDescription">{sewa.description}</p>
            <ul>{sewa.features?.map((feature, index) => <li key={`${sewa.id}-feature-${index}`}><Check aria-hidden="true" />{feature}</li>)}</ul>
            <button type="button" className={`dn-packageButton ${sewa.price === 11000 ? "dn-sponsorButton" : ""}`} onClick={() => openContribution(sewa)} aria-label={`${sewa.buttonLabel || "Choose Amount"}: ${sewa.title}`} aria-haspopup="dialog" aria-pressed={isSelected}>
              {!isSelected && sewa.price !== 11000 && <sewa.Icon aria-hidden="true" />}{isSelected ? c("selected") : sewa.buttonLabel || "Choose Amount"}
            </button>
          </div>
        </article>;
      })}</div></div>
    </section>
  );
  const fullCremation = selected?.title.toLowerCase().includes("antim sanskar") && amount >= selected.price;
  const impactDescription = fullCremation
    ? `Your ${money(amount)} can fund one complete Hindu cremation for an unclaimed person after official authorisation.`
    : selected && selected.price > 0 && amount < selected.price
      ? `Your ${money(amount)} helps towards ${selected.title}. A smaller donation helps towards the cost.`
      : selected?.subtitle?.replaceAll("{amount}", money(amount)) || `Your ${money(amount)} supports ${selected?.title || "dignified last-rites assistance"}.`;

  return <div id="donation-page" data-no-accent>
    <Topbar /><Navbar />
    <main className="dn-main">
      {hero.enabled !== false && <section className="dn-hero">
        <Image src={imageOrFallback(hero.image, "/assets/donation/hero-care.webp")} alt="A Moksha Sewa volunteer comforting an elderly woman" fill priority quality={100} sizes="100vw" className="dn-heroImage" />
        <div className="dn-heroShade" /><div className="dn-headerContainer"><div className="dn-heroContent">
          <div className="dn-heroEyebrow">{hero.eyebrow}</div>
          <h1>{(hero.title || "").split("\n").map((line, index) => index === 0 ? <span key={`hero-${index}`}>{line}</span> : <em key={`hero-${index}`}>{line}</em>)}</h1>
          <p>{hero.description}</p><div className="dn-heroActions"><a className="dn-primaryButton" href="#choose-sewa">{hero.buttonLabel}</a><a className="dn-textLink" href="#choose-sewa">{hero.secondaryButtonLabel}</a></div>
        </div></div>
      </section>}
      {trust.enabled !== false && <div className="dn-trustStrip"><div className="dn-headerContainer">{(trust.items || []).map((item, index) => <div key={`trust-${index}`}>{item.title || item.label || item.value}</div>)}</div></div>}
      {renderPackages(causes, mainPackages, "choose-sewa", "Sacred Farewell")}
      {renderPackages(rites, postPackages, "post-cremation-sewa", "Sacred Rites")}

      {showForm && selected && <section id="donate-form" ref={formCard} className="dn-donationSection" aria-labelledby="donation-form-heading">
        <div className="dn-container dn-formGrid"><div className="dn-formCard">
          <div className="dn-formEyebrow">{f("eyebrow")}</div><h2 id="donation-form-heading"><AccentTitle text={f("title")} accent="Their Dignity" /></h2>
          <div className="dn-selection"><div><small>Selected Sewa</small><strong>{selected.title}</strong><span className="dn-selectedAmount" aria-live="polite">{amount > 0 ? money(amount) : "Enter an amount"}</span></div><button type="button" className="dn-changeSewa" onClick={openPackageChooser} aria-haspopup="dialog">{f("change")}</button></div>
          <form onSubmit={submitDonation}>
            <fieldset className="dn-frequency"><legend>{f("frequency")}</legend><div>{(["once", "monthly"] as const).map((value) => <button type="button" key={value} aria-pressed={frequency === value} className={frequency === value ? "dn-activeFrequency" : ""} onClick={() => setFrequency(value)}>{f(value)}</button>)}</div></fieldset>
            <div className="dn-fieldGrid">
              {customSelected && <label htmlFor="donation-custom" className="dn-customFormAmount">Custom Amount *<input id="donation-custom" inputMode="numeric" value={customAmount} onChange={(event) => setCustomAmount(event.target.value.replace(/\D/g, "").slice(0, 7))} required placeholder={f("customPlaceholder")} /></label>}
              <label htmlFor="donation-name">{f("name")}<input id="donation-name" name="name" autoComplete="name" value={donor.name} onChange={(event) => updateDonor("name", event.target.value)} required minLength={2} maxLength={60} placeholder={f("namePlaceholder")} /></label>
              <label htmlFor="donation-phone">{f("phone")}<input id="donation-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={donor.phone} onChange={(event) => updateDonor("phone", event.target.value)} required pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" maxLength={10} placeholder={f("phonePlaceholder")} /></label>
              <label htmlFor="donation-email">{f("email")}<input id="donation-email" name="email" type="email" autoComplete="email" value={donor.email} onChange={(event) => updateDonor("email", event.target.value)} required maxLength={254} placeholder={f("emailPlaceholder")} /></label>
              <label htmlFor="donation-pincode">{f("pincode")}<input id="donation-pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" value={donor.pincode} onChange={(event) => updateDonor("pincode", event.target.value)} pattern="[0-9]{6}" title="Enter a valid 6-digit PIN code" maxLength={6} placeholder={f("pincodePlaceholder")} /></label>
              <label htmlFor="donation-pan">{panRequired ? "PAN *" : f("pan")}<input id="donation-pan" name="pan" value={donor.pan} onChange={(event) => updateDonor("pan", event.target.value)} required={panRequired} pattern="[A-Z]{5}[0-9]{4}[A-Z]" title={panRequired ? "PAN is required for donations above ₹1,100. Enter a valid PAN." : "Enter a valid PAN, for example ABCDE1234F"} maxLength={10} placeholder={f("panPlaceholder")} /></label>
              <label htmlFor="donation-dedication">{f("dedication")}<input id="donation-dedication" name="dedication" value={donor.dedication} onChange={(event) => updateDonor("dedication", event.target.value)} maxLength={60} placeholder={f("dedicationPlaceholder")} /></label>
            </div>
            <label className="dn-anonymous"><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} />{f("anonymous")}</label>
            {status && <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "dn-error" : "dn-success"}>{status.message}</p>}
            <button type="submit" className="dn-paymentButton" disabled={busy || checkoutOpen}>{busy ? f("processing") : f("submit")}<ArrowRight aria-hidden="true" /></button>
          </form>
        </div><div className="dn-impactColumn">
          <div className="dn-impactCard"><div className="dn-impactIcon"><HandHeart aria-hidden="true" /></div><div><div className="dn-impactEyebrow">{f("impactLabel")}</div><h3>{fullCremation ? f("impactTitle") : f("partialTitle")}</h3><p>{impactDescription}{frequency === "monthly" ? ` ${f("monthlySuffix")}` : ""}</p><ul>{(fullCremation ? selected.features?.slice(0, 2) : selected.features)?.map((feature, index) => <li key={`impact-${index}`}><Check aria-hidden="true" />{feature}</li>)}</ul></div></div>
          <div className="dn-reassurance"><div><span><FileText aria-hidden="true" /></span><div><h3>{f("receiptTitle")}</h3><p>{f("receiptDescription")}</p></div></div><div><span><ShieldCheck aria-hidden="true" /></span><div><h3>{f("securityTitle")}</h3><p>{f("securityDescription")}</p></div></div></div>
          <figure className="dn-closingPhoto"><div><Image src={imageOrFallback(f("image"), "/assets/donation/sewa-team.webp")} alt={f("imageAlt")} fill quality={100} sizes="(max-width: 1023px) 100vw, 50vw" /></div><figcaption>{f("caption")}</figcaption></figure>
        </div></div>
      </section>}
    </main>
    <Footer />
    <dialog ref={dialog} className="dn-contributionDialog" style={choosingPackage ? { width: "min(680px, calc(100% - 24px))" } : undefined} aria-labelledby="contribution-title" onCancel={() => setPending(null)} onClick={(event) => { if (event.target === event.currentTarget) setPending(null); }}>
      {pending && <form onSubmit={continueContribution} className="dn-contributionForm" style={choosingPackage ? { padding: "22px 20px 18px" } : undefined}>
        <button type="button" onClick={() => setPending(null)} className="dn-closeDialog" aria-label={c("close")}><X /></button>
        <h2 id="contribution-title">{choosingPackage ? "Change Sewa" : <AccentTitle text={c("title")} accent="Contribution" />}</h2>
        {choosingPackage ? <fieldset className="dn-sewaChoices" style={{ border: 0, minWidth: 0, padding: 0, margin: "0 0 14px", textAlign: "left" }}>
          <legend style={{ fontSize: 14, marginBottom: 10 }}>Select a Sewa package or Other</legend>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 8 }}>
            {[...mainPackages, ...postPackages, OTHER_PACKAGE].map((sewa) => <label
              key={`choice-${sewa.id}`}
              className={pending.id === sewa.id ? "dn-sewaChoiceSelected" : ""}
              style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, minHeight: 54, padding: "8px 11px", border: `1px solid ${pending.id === sewa.id ? "#c89957" : "#dfd2c2"}`, borderRadius: 9, background: pending.id === sewa.id ? "#f8e8ce" : "#fffaf5", cursor: "pointer" }}
            >
              <input type="radio" name="sewa-package" checked={pending.id === sewa.id} onChange={() => choosePackage(sewa)} style={{ flexShrink: 0, width: 17, height: 17, accentColor: "#896337" }} />
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, fontSize: 13, lineHeight: 1.3 }}>
                <span>{sewa.title}</span>
                <small style={{ display: "block", color: "#80572b", fontSize: 12 }}>{sewa.price ? money(sewa.price) : sewa.id === "other" ? "Custom amount" : c("any")}</small>
              </span>
            </label>)}
          </div>
        </fieldset> : <><h3>{pending.title}</h3><div className="dn-amountOptions">
          {pending.price > 0 && <label className={amountMode === "suggested" ? "dn-chosenAmount" : ""}><input type="radio" name="contribution-amount" checked={amountMode === "suggested"} onChange={() => { setAmountMode("suggested"); setAmountError(""); }} /><span><strong>{money(pending.price)}</strong><small>{c("suggested")}</small></span></label>}
          <label className={amountMode === "custom" ? "dn-chosenAmount" : ""}><input type="radio" name="contribution-amount" checked={amountMode === "custom"} onChange={() => { setAmountMode("custom"); setAmountError(""); }} /><strong>{pending.price ? c("other") : c("any")}</strong></label>
        </div></>}
        {amountMode === "custom" && <label className="dn-customContribution" htmlFor="contribution-custom">{c("other")}<input id="contribution-custom" inputMode="numeric" value={draftAmount} onChange={(event) => { setDraftAmount(event.target.value.replace(/\D/g, "").slice(0, 7)); setAmountError(""); }} placeholder={c("placeholder")} /></label>}
        {!choosingPackage && <><p className="dn-contributionExplanation">{pending.price === 11000 ? `${money(pending.price)} supports one complete cremation after official authorisation.` : pending.subtitle?.replaceAll("{amount}", money(draftValue || pending.price)) || pending.description}</p>
        <p className="dn-partialNote">{c("partial")}</p></>}{amountError && <p role="alert" className="dn-error">{amountError}</p>}
        <button type="submit" className="dn-continueButton">{draftValue > 0 ? c("continue").replace("{amount}", money(draftValue)) : c("continueEmpty")}</button>{!choosingPackage && <p className="dn-noPayment">{c("note")}</p>}
      </form>}
    </dialog>
    <SuccessPopup open={success} onClose={() => setSuccess(false)} title={f("successTitle")} message={f("successMessage")} />
  </div>;
}
