"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";
import SuccessPopup from "@/components/common/SuccessPopup";
import { useWebsiteSection } from "@/components/website/WebsiteContentContext";
import { donationPageSections } from "@/lib/donationPageContent";
import { api, ApiRequestError } from "@/lib/api";
import { buildDonationNarration } from "@/lib/donationNarration";
import { openRazorpayCheckout, type RazorpaySuccessResponse } from "@/lib/razorpay";
import { trackEvent } from "@/lib/analytics";
import { clearDonationDraft, loadDonationDraft, type DonationDraft } from "@/lib/donationDraft";

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const formDefaults = donationPageSections.find((section) => section.key === "donation-form")!;

export default function DonationReview() {
  const router = useRouter();
  const formSection = useWebsiteSection("donation-form");
  const formFields = useMemo(() => new Map([...(formDefaults.fields ?? []), ...(formSection?.fields ?? [])].map((field) => [field.key, field.value])), [formSection]);
  const f = (key: string) => formFields.get(key) || "";

  const [draft, setDraft] = useState<DonationDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [success, setSuccess] = useState(false);
  const submitGuard = useRef(false);

  useEffect(() => {
    const saved = loadDonationDraft();
    if (!saved) { router.replace("/donation#choose-sewa"); return; }
    // Adhoora/galat form review page par nahi aana chahiye — wapas form par bhejo
    const { donor, amount } = saved;
    const complete = Number.isFinite(amount) && amount >= 100
      && /^[A-Za-z][A-Za-z .'-]*[A-Za-z.]$/.test(donor.name.trim())
      && /^[6-9]\d{9}$/.test(donor.phone)
      && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(donor.email.trim())
      && (!donor.pincode || /^\d{6}$/.test(donor.pincode))
      && (amount <= 1100 ? !donor.pan || /^[A-Z]{5}\d{4}[A-Z]$/.test(donor.pan) : /^[A-Z]{5}\d{4}[A-Z]$/.test(donor.pan))
      && saved.anonymous;
    if (!complete) { router.replace("/donation?edit=1#donate-form"); return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage sirf browser me milta hai, isliye mount ke baad hi padh sakte hain
    setDraft(saved); setReady(true);
  }, [router]);

  const verifyPayment = async (donationId: string, payment: RazorpaySuccessResponse, current: DonationDraft) => {
    setBusy(true);
    try {
      await api.post("/donations/verify", { donationId, ...payment });
      trackEvent("donation_completed", { value: current.amount, currency: "INR", service_name: current.cause, method: current.frequency });
      clearDonationDraft();
      setStatus({ type: "success", message: f("successMessage") }); setSuccess(true);
    } catch (error) {
      setStatus({ type: "error", message: error instanceof ApiRequestError ? error.message : "Payment verification failed. Please contact us with your payment details." });
    } finally { setBusy(false); setCheckoutOpen(false); submitGuard.current = false; }
  };

  const proceedToPay = async () => {
    if (!draft || submitGuard.current) return;
    submitGuard.current = true; setBusy(true); setStatus(null);
    const { donor, amount, frequency, cause, sewaTitle } = draft;
    try {
      const result = await api.post<{ donationId: string; order?: { id: string; amount: number; currency: string }; subscriptionId?: string; razorpayKeyId?: string }>("/donations", {
        donorName: donor.name.trim(), donorEmail: donor.email.trim(), donorPhone: donor.phone,
        pincode: donor.pincode || undefined, pan: donor.pan || undefined, dedication: donor.dedication || undefined,
        isAnonymous: draft.anonymous, cause, amount, frequency,
        narration: buildDonationNarration({ causeTitle: sewaTitle, amount, frequency, isCustomAmount: Boolean(draft.customAmount) }),
      });
      setCheckoutOpen(true);
      trackEvent("donation_started", { value: amount, currency: "INR", service_name: cause, method: frequency });
      await openRazorpayCheckout({
        key: result.razorpayKeyId ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "", amount: result.order?.amount,
        currency: result.order?.currency ?? "INR", order_id: result.order?.id, subscription_id: result.subscriptionId,
        name: "Moksha Sewa", description: `Donation — ${sewaTitle}`,
        prefill: { name: donor.name, email: donor.email, contact: donor.phone }, theme: { color: "#8B6336" },
        handler: (payment) => { void verifyPayment(result.donationId, payment, draft); },
        modal: { ondismiss: () => {
          setCheckoutOpen(false); submitGuard.current = false;
          setStatus({ type: "error", message: "Payment was not completed. You can try again anytime." });
          trackEvent("donation_failed", { status: "dismissed", service_name: cause });
        } },
      });
    } catch (error) {
      setCheckoutOpen(false); submitGuard.current = false;
      setStatus({ type: "error", message: error instanceof ApiRequestError ? error.message : "Unable to open payment. Please try again." });
    } finally { setBusy(false); }
  };

  const closeSuccess = () => { setSuccess(false); router.push("/donation"); };
  const paid = status?.type === "success";

  return <div id="donation-page" data-no-accent>
    <Topbar /><Navbar />
    <main className="dn-main dn-review">
      <div className="dn-container">
        <Link href="/donation?edit=1#donate-form" className="dn-reviewBack"><ArrowLeft aria-hidden="true" />Back to Donation Form</Link>
        <div className="dn-reviewEyebrow">Moksha Sewa</div>
        <h1 className="dn-reviewTitle">Review Your Donation</h1>
        <p className="dn-reviewLead">Check your details before proceeding to payment.</p>

        {ready && draft && <div className="dn-reviewGrid">
          <section className="dn-reviewCard" aria-labelledby="review-details">
            <div className="dn-reviewCardHead">
              <h2 id="review-details">Donation Details</h2>
              {!paid && <Link href="/donation?edit=1#donate-form" className="dn-reviewEdit">Edit Details</Link>}
            </div>
            <dl className="dn-reviewList">
              <div><dt>Selected Sewa</dt><dd>{draft.sewaTitle}</dd></div>
              <div><dt>Donation Frequency</dt><dd>{draft.frequency === "monthly" ? "Monthly" : "One-Time"}</dd></div>
            </dl>
            <hr />
            <h2>Donor Details</h2>
            <dl className="dn-reviewList">
              <div><dt>Donor Name</dt><dd>{draft.donor.name}</dd></div>
              <div><dt>Email Address</dt><dd>{draft.donor.email}</dd></div>
              <div><dt>Phone Number</dt><dd>{draft.donor.phone}</dd></div>
            </dl>
          </section>

          <aside className="dn-reviewSummary" aria-labelledby="review-summary">
            <h2 id="review-summary">Donation Summary</h2>
            <div className="dn-reviewLabel">Donation recipient</div>
            <div className="dn-reviewRecipient">Namo Gange Trust</div>
            <hr />
            <div className="dn-reviewLabel">Amount to Pay{draft.frequency === "monthly" ? " (monthly)" : ""}</div>
            <div className="dn-reviewAmount">{money(draft.amount)}</div>
            {status && <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "dn-error" : "dn-success"}>{status.message}</p>}
            {!paid && <button type="button" className="dn-continueButton dn-reviewPay" onClick={proceedToPay} disabled={busy || checkoutOpen}>
              {busy ? f("processing") : `Proceed to Pay ${money(draft.amount)}`}
            </button>}
            <p className="dn-reviewNote">Payment is completed on mokshasewa.org.</p>
          </aside>
        </div>}
      </div>
    </main>
    <Footer />
    <SuccessPopup open={success} onClose={closeSuccess} title={f("successTitle")} message={f("successMessage")} />
  </div>;
}
