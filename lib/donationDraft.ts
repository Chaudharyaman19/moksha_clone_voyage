import type { donationCauseCode } from "@/lib/donationPageContent";

/** Form se Review page tak jaane wala donation data (sessionStorage me rehta hai). */
export type DonationDraft = {
  sewaId: string;
  sewaTitle: string;
  sewaPrice: number;
  cause: ReturnType<typeof donationCauseCode>;
  amount: number;
  customAmount: string;
  customSelected: boolean;
  frequency: "once" | "monthly";
  anonymous: boolean;
  donor: { name: string; phone: string; email: string; pincode: string; pan: string; dedication: string };
};

const KEY = "moksha-donation-draft";

export function saveDonationDraft(draft: DonationDraft) {
  try { sessionStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* storage unavailable */ }
}

export function loadDonationDraft(): DonationDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as DonationDraft;
    return draft && typeof draft.amount === "number" && draft.donor ? draft : null;
  } catch { return null; }
}

export function clearDonationDraft() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}

