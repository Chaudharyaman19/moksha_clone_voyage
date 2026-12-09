"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Amphora, ArrowRight, Check, FileText, Flame, HandHeart, ShieldCheck, Truck, Utensils, Waves, X } from "lucide-react";
import { PiFlowerLotus } from "@/lib/icons/pi";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import { useRouter } from "next/navigation";
import { imageOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";
import { donationCauseCode, donationPageSections } from "@/lib/donationPageContent";
import type { LandingSectionContent, LandingSectionItem } from "@/lib/landingContent";
import { clearDonationDraft, loadDonationDraft, saveDonationDraft } from "@/lib/donationDraft";

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
type FieldKey = "amount" | "name" | "phone" | "email" | "pincode" | "pan" | "consent";
const FIELD_ORDER: FieldKey[] = ["amount", "name", "phone", "email", "pincode", "pan", "consent"];
const FIELD_INPUT_ID: Record<FieldKey, string> = {
  amount: "donation-custom", name: "donation-name", phone: "donation-phone", email: "donation-email",
  pincode: "donation-pincode", pan: "donation-pan", consent: "donation-consent",
};
const FIELD_LABEL: Record<FieldKey, string> = {
  amount: "Donation Amount", name: "Full Name", phone: "Mobile Number", email: "Email Address",
  pincode: "PIN Code", pan: "PAN", consent: "Confirmation checkbox",
};
const errorText = { color: "#9c2710", fontSize: 13, fontWeight: 500, lineHeight: 1.4 } as const;
const errorInput = { borderColor: "#c0391b", boxShadow: "0 0 0 1px #c0391b" } as const;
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
    features: item.features?.filter((feature) => feature?.trim()),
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
  const [otherRemark, setOtherRemark] = useState("");
  const [customSelected, setCustomSelected] = useState(false);
  const [choosingPackage, setChoosingPackage] = useState(false);
  const [amountError, setAmountError] = useState("");
  const [showForm, setShowForm] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [frequency, setFrequency] = useState<"once" | "monthly">("once");
  const [anonymous, setAnonymous] = useState(false);
  const [donor, setDonor] = useState({ name: "", phone: "", email: "", pincode: "", pan: "", dedication: "" });
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const formCard = useRef<HTMLElement>(null);
  const submitGuard = useRef(false);
  const amount = selected && !customSelected ? selected.price : Number(customAmount);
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
    setPending(selected ?? OTHER_PACKAGE);
    setAmountMode(selected && !customSelected && selected.price > 0 ? "suggested" : "custom");
    setDraftAmount(customSelected || !selected ? customAmount : "");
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
    if (!pending || !Number.isFinite(draftValue) || draftValue < 100) {
      setAmountError(c("minimum").replace(/₹\s*50\b/g, "₹100"));
      return;
    }
    setSelected(pending); setCustomAmount(amountMode === "custom" ? draftAmount : "");
    setCustomSelected(amountMode === "custom");
    setPending(null); setShowForm(true); clearFieldError("amount");
    requestAnimationFrame(() => formCard.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const clearFieldError = (key: FieldKey) => {
    setStatus(null);
    setFieldErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };
  const validateForm = () => {
    const errors: Partial<Record<FieldKey, string>> = {};
    const name = donor.name.trim();
    const email = donor.email.trim();
    if (!selected && !customAmount) errors.amount = "Please select a Sewa or enter a donation amount.";
    else if (!Number.isFinite(amount) || amount < 100) errors.amount = "Please enter a donation amount of at least ₹100.";
    if (!name) errors.name = "Please enter your full name.";
    else if (name.length < 2 || !/^[A-Za-z][A-Za-z .'-]*[A-Za-z.]$/.test(name)) errors.name = "Please enter a valid name using letters only.";
    if (!donor.phone) errors.phone = "Please enter your mobile number.";
    else if (!/^[6-9]\d{9}$/.test(donor.phone)) errors.phone = "Please enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";
    if (!email) errors.email = "Please enter your email address. Your donation receipt is sent to this email.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = "Please enter a valid email address, for example you@example.com.";
    if (donor.pincode && !/^\d{6}$/.test(donor.pincode)) errors.pincode = "Please enter a valid 6-digit PIN code, or leave it empty.";
    if (panRequired && !donor.pan) errors.pan = "PAN is required for donations above ₹1,100.";
    else if (donor.pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(donor.pan)) errors.pan = "Please enter a valid PAN, for example ABCDE1234F.";
    if (!anonymous) errors.consent = "Please tick the checkbox to continue.";
    return errors;
  };
  const updateDonor = (name: keyof typeof donor, value: string) => {
    // Naam me sirf letters, space, . ' - (number ya symbol type hi nahi honge)
    if (name === "name" || name === "dedication") value = value.replace(/[^A-Za-z\s.'-]/g, "").replace(/^[\s.'-]+/, "").replace(/\s{2,}/g, " ");
    // Mobile: sirf digits, pehla digit 6-9
    if (name === "phone") value = value.replace(/\D/g, "").replace(/^[0-5]+/, "").slice(0, 10);
    if (name === "pincode") value = value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 6);
    // PAN: ABCDE1234F — pehle 5 letters, phir 4 digits, aakhri 1 letter
    if (name === "pan") value = [...value.toUpperCase().replace(/[^A-Z0-9]/g, "")].reduce((pan, char) => {
      const wantsLetter = pan.length < 5 || pan.length === 9;
      return pan.length < 10 && (wantsLetter ? /[A-Z]/.test(char) : /\d/.test(char)) ? pan + char : pan;
    }, "");
    setDonor((previous) => ({ ...previous, [name]: value }));
    if (name !== "dedication") clearFieldError(name);
  };

  // Sirf "Edit Details" / "Back to Donation Form" (?edit=1) se aane par pichhla draft bharo; normal refresh par draft clear karo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isEdit = params.has("edit");
    if (!isEdit) {
      clearDonationDraft();
      setHydrated(true);
      return;
    }
    const draft = loadDonationDraft();
    const sewa = draft && [...mainPackages, ...postPackages, OTHER_PACKAGE].find((item) => item.id === draft.sewaId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage sirf browser me milta hai, isliye mount ke baad hi padh sakte hain
    setHydrated(true);
    if (!draft || !sewa) return;
    setSelected(sewa); setCustomAmount(draft.customAmount); setCustomSelected(draft.customSelected);
    if (sewa.id === "other" && draft.sewaTitle.startsWith("Other - ")) setOtherRemark(draft.sewaTitle.slice(8));
    setFrequency(draft.frequency); setAnonymous(draft.anonymous); setDonor(draft.donor); setShowForm(true);
    requestAnimationFrame(() => formCard.current?.scrollIntoView({ block: "start" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sirf page load par ek baar
  }, []);

  // Form me jo bhi bhara hai, use har change par yaad rakho (Back, refresh ya Donate link se wapas aane par bhi bhara mile)
  useEffect(() => {
    if (!hydrated || !showForm || (!selected && !customAmount)) return;
    const activePackage = selected ?? OTHER_PACKAGE;
    const sewaTitle = activePackage.id === "other" && otherRemark.trim() ? `Other - ${otherRemark.trim()}` : activePackage.title;
    saveDonationDraft({
      sewaId: activePackage.id, sewaTitle, sewaPrice: activePackage.price, cause: activePackage.code,
      amount, customAmount, customSelected: customSelected || !selected, frequency, anonymous, donor,
    });
  }, [hydrated, showForm, selected, otherRemark, amount, customAmount, customSelected, frequency, anonymous, donor]);

  const submitDonation = (event: FormEvent) => {
    event.preventDefault();
    if (submitGuard.current) return;
    const errors = validateForm();
    const invalid = FIELD_ORDER.filter((key) => errors[key]);
    setFieldErrors(errors);
    if (invalid.length) {
      setStatus({ type: "error", message: `Please complete the following before continuing: ${invalid.map((key) => FIELD_LABEL[key]).join(", ")}.` });
      const first = document.getElementById(FIELD_INPUT_ID[invalid[0]]) ?? (invalid[0] === "amount" ? document.getElementById("donation-amount") : null);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return;
    }
    const activePackage = selected ?? OTHER_PACKAGE;
    const sewaTitle = activePackage.id === "other" && otherRemark.trim() ? `Other - ${otherRemark.trim()}` : activePackage.title;
    submitGuard.current = true; setBusy(true); setStatus(null);
    saveDonationDraft({
      sewaId: activePackage.id, sewaTitle, sewaPrice: activePackage.price, cause: activePackage.code,
      amount, customAmount, customSelected: customSelected || !selected, frequency, anonymous, donor,
    });
    router.push("/donation/review");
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
  const impactDescription = amount <= 0
    ? "Select a Sewa or enter an amount to support dignified last-rites assistance."
    : fullCremation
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

      {showForm && <section id="donate-form" ref={formCard} className="dn-donationSection" aria-labelledby="donation-form-heading">
        <div className="dn-container dn-formGrid"><div className="dn-formCard">
          <div className="dn-formEyebrow">{f("eyebrow")}</div><h2 id="donation-form-heading"><AccentTitle text={f("title")} accent="Their Dignity" /></h2>
          <div className="dn-selection">
            <div>
              <small>Selected Sewa</small>
              <strong>{selected ? (selected.id === "other" && otherRemark.trim() ? `${selected.title} / ${otherRemark.trim()}` : selected.title) : "No Sewa Selected"}</strong>
              <span className="dn-selectedAmount" aria-live="polite">{amount > 0 ? money(amount) : "Enter an amount"}</span>
            </div>
            <button type="button" className="dn-changeSewa" onClick={openPackageChooser} aria-haspopup="dialog">Select Sewa</button>
          </div>
          <form onSubmit={submitDonation} noValidate>
            <fieldset className="dn-frequency"><legend>{f("frequency")}</legend><div>{(["once", "monthly"] as const).map((value) => <button type="button" key={value} aria-pressed={frequency === value} className={frequency === value ? "dn-activeFrequency" : ""} onClick={() => setFrequency(value)}>{f(value)}</button>)}</div></fieldset>
            <div className="dn-fieldGrid">
              {customSelected ? (
                <label htmlFor="donation-custom">Custom Amount *<input id="donation-custom" inputMode="numeric" value={customAmount} onChange={(event) => { setCustomAmount(event.target.value.replace(/\D/g, "").slice(0, 7)); clearFieldError("amount"); }} required aria-invalid={Boolean(fieldErrors.amount)} aria-describedby={fieldErrors.amount ? "donation-amount-error" : undefined} style={fieldErrors.amount ? errorInput : undefined} placeholder={f("customPlaceholder").replace(/₹\s*50\b/g, "₹100")} />{fieldErrors.amount && <span id="donation-amount-error" style={errorText}>{fieldErrors.amount}</span>}</label>
              ) : selected ? (
                <label htmlFor="donation-amount">Donation Amount<input id="donation-amount" value={money(selected.price)} readOnly /></label>
              ) : (
                <>
                  <label htmlFor="donation-amount">Donation Amount<input id="donation-amount" value="" readOnly placeholder="Select a Sewa" /></label>
                  <label htmlFor="donation-custom">Custom Amount *<input id="donation-custom" inputMode="numeric" value={customAmount} onChange={(event) => { setCustomAmount(event.target.value.replace(/\D/g, "").slice(0, 7)); clearFieldError("amount"); }} required aria-invalid={Boolean(fieldErrors.amount)} aria-describedby={fieldErrors.amount ? "donation-amount-error" : undefined} style={fieldErrors.amount ? errorInput : undefined} placeholder={f("customPlaceholder").replace(/₹\s*50\b/g, "₹100")} />{fieldErrors.amount && <span id="donation-amount-error" style={errorText}>{fieldErrors.amount}</span>}</label>
                </>
              )}
              <label htmlFor="donation-name">{f("name")}<input id="donation-name" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "donation-name-error" : undefined} style={fieldErrors.name ? errorInput : undefined} name="name" autoComplete="name" value={donor.name} onChange={(event) => updateDonor("name", event.target.value)} required minLength={2} maxLength={60} pattern="[A-Za-z][A-Za-z .'\-]*[A-Za-z.]" title="Enter your name using letters only" placeholder={f("namePlaceholder")} />{fieldErrors.name && <span id="donation-name-error" style={errorText}>{fieldErrors.name}</span>}</label>
              <label htmlFor="donation-phone">{f("phone").replace("Phone Number", "Mobile Number")}<input id="donation-phone" aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "donation-phone-error" : undefined} style={fieldErrors.phone ? errorInput : undefined} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={donor.phone} onChange={(event) => updateDonor("phone", event.target.value)} required pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" maxLength={10} placeholder={f("phonePlaceholder").replace("phone number", "mobile number")} />{fieldErrors.phone && <span id="donation-phone-error" style={errorText}>{fieldErrors.phone}</span>}</label>
              <label htmlFor="donation-email">Email Address *<input id="donation-email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "donation-email-error" : undefined} style={fieldErrors.email ? errorInput : undefined} name="email" type="email" autoComplete="email" value={donor.email} onChange={(event) => updateDonor("email", event.target.value.trim())} required maxLength={254} pattern="[^@\s]+@[^@\s]+\.[^@\s]+" title="Enter a valid email address, for example you@example.com" placeholder={f("emailPlaceholder")} />{fieldErrors.email && <span id="donation-email-error" style={errorText}>{fieldErrors.email}</span>}</label>
              <label htmlFor="donation-pincode">{f("pincode")}<input id="donation-pincode" aria-invalid={Boolean(fieldErrors.pincode)} aria-describedby={fieldErrors.pincode ? "donation-pincode-error" : undefined} style={fieldErrors.pincode ? errorInput : undefined} name="pincode" inputMode="numeric" autoComplete="postal-code" value={donor.pincode} onChange={(event) => updateDonor("pincode", event.target.value)} pattern="[0-9]{6}" title="Enter a valid 6-digit PIN code" maxLength={6} placeholder={f("pincodePlaceholder")} />{fieldErrors.pincode && <span id="donation-pincode-error" style={errorText}>{fieldErrors.pincode}</span>}</label>
              <label htmlFor="donation-pan">{panRequired ? "PAN *" : f("pan")}<input id="donation-pan" aria-invalid={Boolean(fieldErrors.pan)} aria-describedby={fieldErrors.pan ? "donation-pan-error" : undefined} style={fieldErrors.pan ? errorInput : undefined} name="pan" value={donor.pan} onChange={(event) => updateDonor("pan", event.target.value)} required={panRequired} pattern="[A-Z]{5}[0-9]{4}[A-Z]" title={panRequired ? "PAN is required for donations above ₹1,100. Enter a valid PAN." : "Enter a valid PAN, for example ABCDE1234F"} maxLength={10} placeholder={f("panPlaceholder")} />{fieldErrors.pan && <span id="donation-pan-error" style={errorText}>{fieldErrors.pan}</span>}</label>
              <label htmlFor="donation-dedication" className={selected || customSelected ? "dn-customFormAmount" : undefined}>{f("dedication")}<input id="donation-dedication" name="dedication" value={donor.dedication} onChange={(event) => updateDonor("dedication", event.target.value)} maxLength={60} placeholder={f("dedicationPlaceholder")} /></label>
            </div>
            <label className="dn-anonymous" htmlFor="donation-consent"><input id="donation-consent" type="checkbox" required aria-invalid={Boolean(fieldErrors.consent)} aria-describedby={fieldErrors.consent ? "donation-consent-error" : undefined} checked={anonymous} onChange={(event) => { setAnonymous(event.target.checked); if (event.target.checked) clearFieldError("consent"); }} />{f("anonymous")}</label>
            {fieldErrors.consent && <p id="donation-consent-error" style={{ ...errorText, margin: "-8px 0 12px" }}>{fieldErrors.consent}</p>}
            {status && <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "dn-error" : "dn-success"}>{status.message}</p>}
            <button type="submit" className="dn-paymentButton" disabled={busy} aria-busy={busy}>{busy ? f("processing") : f("submit")}<ArrowRight aria-hidden="true" /></button>
          </form>
        </div><div className="dn-impactColumn">
            <div className="dn-impactCard"><div className="dn-impactIcon"><HandHeart aria-hidden="true" /></div><div><div className="dn-impactEyebrow">{f("impactLabel")}</div><h3>{fullCremation ? f("impactTitle") : f("partialTitle")}</h3><p>{impactDescription}{frequency === "monthly" ? ` ${f("monthlySuffix")}` : ""}</p><ul>{(fullCremation ? selected?.features?.slice(0, 2) : selected?.features)?.map((feature, index) => <li key={`impact-${index}`}><Check aria-hidden="true" />{feature}</li>)}</ul></div></div>
            <div className="dn-reassurance"><div><span><FileText aria-hidden="true" /></span><div><h3>{f("receiptTitle")}</h3><p>{f("receiptDescription")}</p></div></div><div><span><ShieldCheck aria-hidden="true" /></span><div><h3>{f("securityTitle")}</h3><p>{f("securityDescription")}</p></div></div></div>
            <figure className="dn-closingPhoto"><div><Image src={imageOrFallback(f("image"), "/assets/donation/sewa-team.webp")} alt={f("imageAlt")} fill quality={100} sizes="(max-width: 1023px) 100vw, 50vw" /></div><figcaption>{f("caption")}</figcaption></figure>
          </div></div>
      </section>}
    </main>
    <Footer />
    <dialog ref={dialog} className="dn-contributionDialog" style={choosingPackage ? { width: "min(680px, calc(100% - 24px))" } : undefined} aria-labelledby="contribution-title" onCancel={() => setPending(null)} onClick={(event) => { if (event.target === event.currentTarget) setPending(null); }}>
      {pending && <form onSubmit={continueContribution} className="dn-contributionForm" style={choosingPackage ? { padding: "22px 20px 18px" } : undefined}>
        <button type="button" onClick={() => setPending(null)} className="dn-closeDialog" aria-label={c("close")}><X /></button>
        <h2 id="contribution-title">{choosingPackage ? "Select Sewa" : <AccentTitle text={c("title")} accent="Contribution" />}</h2>
        {choosingPackage ? <fieldset className="dn-sewaChoices" style={{ border: 0, minWidth: 0, padding: 0, margin: "0 0 14px", textAlign: "left" }}>
          <legend style={{ fontSize: 14, marginBottom: 10 }}>Select a Sewa package or Other</legend>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 8, alignItems: "stretch" }}>
            {[...mainPackages, ...postPackages].map((sewa) => <label
              key={`choice-${sewa.id}`}
              className={pending.id === sewa.id ? "dn-sewaChoiceSelected" : ""}
              style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, minHeight: 54, padding: "8px 11px", border: `1px solid ${pending.id === sewa.id ? "#c89957" : "#dfd2c2"}`, borderRadius: 9, background: pending.id === sewa.id ? "#f8e8ce" : "#fffaf5", cursor: "pointer" }}
            >
              <input type="radio" name="sewa-package" checked={pending.id === sewa.id} onChange={() => choosePackage(sewa)} style={{ flexShrink: 0, width: 17, height: 17, accentColor: "#896337" }} />
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, fontSize: 13, lineHeight: 1.3 }}>
                <span>{sewa.title}</span>
                <small style={{ display: "block", color: "#80572b", fontSize: 12 }}>{sewa.price ? money(sewa.price) : c("any")}</small>
              </span>
            </label>)}
            <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 8, width: "100%" }}>
              <label
                key={`choice-${OTHER_PACKAGE.id}`}
                className={pending.id === OTHER_PACKAGE.id ? "dn-sewaChoiceSelected" : ""}
                style={{ flex: "0 1 160px", display: "flex", alignItems: "center", gap: 8, minWidth: 0, minHeight: 42, padding: "4px 10px", border: `1px solid ${pending.id === OTHER_PACKAGE.id ? "#c89957" : "#dfd2c2"}`, borderRadius: 9, background: pending.id === OTHER_PACKAGE.id ? "#f8e8ce" : "#fffaf5", cursor: "pointer" }}
              >
                <input type="radio" name="sewa-package" checked={pending.id === OTHER_PACKAGE.id} onChange={() => choosePackage(OTHER_PACKAGE)} style={{ flexShrink: 0, width: 16, height: 16, accentColor: "#896337" }} />
                <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0, fontSize: 13, lineHeight: 1.15 }}>
                  <span>{OTHER_PACKAGE.title}</span>
                  <small style={{ display: "block", marginTop: 0, color: "#80572b", fontSize: 11 }}>Custom amount</small>
                </span>
              </label>
              {amountMode === "custom" && <label className="dn-customContribution" htmlFor="contribution-custom" style={{ flex: "1 1 150px", width: "100%", margin: 0, padding: 0, border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-end", gap: 2, fontSize: 11, lineHeight: 1.1, cursor: "default" }}><span>{c("other")}</span><input id="contribution-custom" inputMode="numeric" value={draftAmount} onChange={(event) => { setDraftAmount(event.target.value.replace(/\D/g, "").slice(0, 7)); setAmountError(""); }} placeholder={c("placeholder").replace(/₹\s*50\b/g, "₹100")} style={{ width: "100%", minHeight: 30, height: 30, padding: "3px 10px", fontSize: 13 }} /></label>}
              {pending.id === OTHER_PACKAGE.id && <label className="dn-customContribution" htmlFor="contribution-remark" style={{ flex: "1 1 180px", width: "100%", margin: 0, padding: 0, border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-end", gap: 2, fontSize: 11, lineHeight: 1.1, cursor: "default" }}><span>Remark</span><input id="contribution-remark" type="text" value={otherRemark} onChange={(event) => setOtherRemark(event.target.value.slice(0, 80))} placeholder="Which sewa (optional)" style={{ width: "100%", minHeight: 30, height: 30, padding: "3px 10px", fontSize: 13 }} /></label>}
            </div>
          </div>
        </fieldset> : <><h3>{pending.title}</h3><div className="dn-amountOptions">
          {pending.price > 0 && <label className={amountMode === "suggested" ? "dn-chosenAmount" : ""}><input type="radio" name="contribution-amount" checked={amountMode === "suggested"} onChange={() => { setAmountMode("suggested"); setAmountError(""); }} /><span><strong>{money(pending.price)}</strong><small>{c("suggested")}</small></span></label>}
          <label className={amountMode === "custom" ? "dn-chosenAmount" : ""}><input type="radio" name="contribution-amount" checked={amountMode === "custom"} onChange={() => { setAmountMode("custom"); setAmountError(""); }} /><strong>{pending.price ? c("other") : c("any")}</strong></label>
        </div></>}
        {!choosingPackage && amountMode === "custom" && <label className="dn-customContribution" htmlFor="contribution-custom">{c("other")}<input id="contribution-custom" inputMode="numeric" value={draftAmount} onChange={(event) => { setDraftAmount(event.target.value.replace(/\D/g, "").slice(0, 7)); setAmountError(""); }} placeholder={c("placeholder").replace(/₹\s*50\b/g, "₹100")} /></label>}
        {!choosingPackage && <><p className="dn-contributionExplanation">{pending.price === 11000 ? `${money(pending.price)} supports one complete cremation after official authorisation.` : pending.subtitle?.replaceAll("{amount}", money(draftValue || pending.price)) || pending.description}</p>
          <p className="dn-partialNote">{c("partial")}</p></>}{amountError && <p role="alert" className="dn-error">{amountError}</p>}
        <button type="submit" className="dn-continueButton">{draftValue > 0 ? c("continue").replace("{amount}", money(draftValue)) : c("continueEmpty")}</button>{!choosingPackage && <p className="dn-noPayment">{c("note")}</p>}
      </form>}
    </dialog>
  </div>;
}
