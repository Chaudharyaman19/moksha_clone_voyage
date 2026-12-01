export interface DonationNarrationInput {
  causeTitle?: string | null;
  amount: number;
  frequency: "once" | "monthly";
  isCustomAmount: boolean;
}

export function buildDonationNarration({
  causeTitle,
  amount,
  frequency,
  isCustomAmount,
}: DonationNarrationInput): string {
  const freqLabel = frequency === "monthly" ? "Monthly" : "One-Time";
  const formattedAmount = amount > 0 ? `₹${amount.toLocaleString("en-IN")}` : "₹0";

  if (isCustomAmount || !causeTitle) {
    if (amount <= 0) {
      return `Select a donation package or enter a custom amount (${freqLabel}) to generate your contribution narration.`;
    }
    if (causeTitle) {
      return `${freqLabel} custom contribution of ${formattedAmount} towards ${causeTitle} to support Moksha Sewa's dignified last-rites and humanitarian care.`;
    }
    return `${freqLabel} custom contribution of ${formattedAmount} to support Moksha Sewa's dignified last-rites, transport, and family relief services.`;
  }

  return `${freqLabel} contribution of ${formattedAmount} for ${causeTitle} to support Moksha Sewa's dignified last-rites and humanitarian care.`;
}
