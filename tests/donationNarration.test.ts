/// <reference types="../../moksha-backend-v1/node_modules/@types/jest" />
import fs from "fs";
import path from "path";
import { buildDonationNarration } from "../lib/donationNarration";

const DONATION_COMPONENT_PATH = path.resolve(
  __dirname,
  "../components/page-features/donation/Donation.tsx"
);

describe("Donation Narration", () => {
  describe("1. buildDonationNarration helper", () => {
    it("generates narration for a selected package with One-Time frequency", () => {
      const result = buildDonationNarration({
        causeTitle: "Last-Rites Assistance",
        amount: 2100,
        frequency: "once",
        isCustomAmount: false,
      });

      expect(result).toBe(
        "One-Time contribution of ₹2,100 for Last-Rites Assistance to support Moksha Sewa's dignified last-rites and humanitarian care."
      );
    });

    it("generates narration for a selected package with Monthly frequency", () => {
      const result = buildDonationNarration({
        causeTitle: "Transport Support",
        amount: 5100,
        frequency: "monthly",
        isCustomAmount: false,
      });

      expect(result).toBe(
        "Monthly contribution of ₹5,100 for Transport Support to support Moksha Sewa's dignified last-rites and humanitarian care."
      );
    });

    it("generates custom amount narration when no package is selected", () => {
      const result = buildDonationNarration({
        causeTitle: null,
        amount: 1500,
        frequency: "once",
        isCustomAmount: true,
      });

      expect(result).toBe(
        "One-Time custom contribution of ₹1,500 to support Moksha Sewa's dignified last-rites, transport, and family relief services."
      );
    });

    it("generates custom amount narration when a package is selected and custom amount overrides it", () => {
      const result = buildDonationNarration({
        causeTitle: "Family Relief Support",
        amount: 10000,
        frequency: "monthly",
        isCustomAmount: true,
      });

      expect(result).toBe(
        "Monthly custom contribution of ₹10,000 towards Family Relief Support to support Moksha Sewa's dignified last-rites and humanitarian care."
      );
    });

    it("generates a prompt message when amount is 0", () => {
      const result = buildDonationNarration({
        causeTitle: null,
        amount: 0,
        frequency: "once",
        isCustomAmount: false,
      });

      expect(result).toContain("Select a donation package or enter a custom amount (One-Time)");
    });
  });

  describe("2. Donation.tsx integration", () => {
    const source = fs.readFileSync(DONATION_COMPONENT_PATH, "utf8");

    it("renders the Donation Narration section inside the form", () => {
      expect(source).toContain("Donation Narration");
      expect(source).toContain("{donationNarration}");
    });

    it("includes narration in the createDonation submission payload", () => {
      expect(source).toContain("narration: donationNarration,");
    });
  });
});
