import Image from "next/image";
import type { ReactNode } from "react";

/*
 * Shared building blocks for the Moksha Sewa volunteer journey
 * (landing → registration form → application received).
 *
 * Colours follow the Moksha Sewa website theme (topbar gold-brown, cream navbar, dark brown
 * headings) instead of the navy used in the design mock-ups.
 */

export const SEWA_LOGO_SRC = "/homelogo/mok.png";

export const VOLUNTEER_IMAGES = {
  landingHero: "/volunteer-sewa/hero-volunteer-comfort.webp",
  chairman: "/volunteer-sewa/chairman-vijay-sharma.webp",
  howToJoin: "/volunteer-sewa/how-to-join-guidance.webp",
  faq: "/volunteer-sewa/faq-coordinator.webp",
  registration: "/volunteer-sewa/registration-family.webp",
  applicationReceived: "/volunteer-sewa/application-coordinator.webp",
} as const;

export const VOLUNTEER_ROUTES = {
  landing: "/volunteer/register",
  register: "/volunteer/apply",
  received: "/volunteer/application-received",
  codeOfConduct: "/code-of-conduct",
  contact: "/contact",
} as const;

/** Session key the registration form writes on success and the confirmation page reads. */
export const APPLICATION_STORAGE_KEY = "moksha-sewa:volunteer-application";

export interface StoredApplication {
  reference?: string;
  firstName?: string;
  submittedAt: string;
}

/** Primary call to action (gold-brown, same family as the site topbar). */
export const primaryButtonClass =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] bg-gradient-to-b from-[#9C794C] to-[#7A5A31] px-5 py-2 text-center text-[14.5px] font-semibold leading-tight text-white shadow-[0_8px_18px_rgba(115,83,47,0.24)] transition hover:from-[#8B6A3E] hover:to-[#6B4E2A] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C99A4B]/35 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]";

/** Secondary/outline call to action. */
export const outlineButtonClass =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] border-[1.5px] border-[#8B6A3E] bg-white/80 px-5 py-2 text-center text-[14.5px] font-semibold leading-tight text-[#5A4030] transition hover:bg-[#8B6A3E] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C99A4B]/35 sm:text-[15px]";

/** Gold CTA used on dark/hero surfaces (matches the footer band buttons). */
export const goldButtonClass =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[8px] border border-[#DE932A] bg-gradient-to-b from-[#FED87A] via-[#F8AB2E] to-[#DD7D15] px-5 py-2 text-center text-[14.5px] font-bold leading-tight text-[#2C1810] shadow-[0_8px_18px_rgba(183,107,22,0.25)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F4C46A]/45 sm:text-[15px]";

export function SewaLogo({ className = "h-[64px] w-[82px]" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Image src={SEWA_LOGO_SRC} alt="Moksha Sewa logo" fill quality={100} sizes="140px" className="object-contain object-left" />
    </div>
  );
}

/** Small uppercase label, optionally with a leading and/or trailing rule. */
export function Eyebrow({
  children,
  lead = false,
  trail = false,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  lead?: boolean;
  trail?: boolean;
  tone?: "light" | "dark";
  className?: string;
}) {
  const text = tone === "dark" ? "text-[#F4C46A]" : "text-[#B76B16]";
  const rule = tone === "dark" ? "bg-[#F4C46A]" : "bg-[#C99A4B]";
  return (
    <p className={`flex items-center gap-2.5 text-[12.5px] font-bold uppercase tracking-[0.12em] sm:text-[13px] ${text} ${className}`}>
      {lead && <span aria-hidden className={`h-[2px] w-7 shrink-0 sm:w-9 ${rule}`} />}
      <span className="min-w-0">{children}</span>
      {trail && <span aria-hidden className={`h-[2px] w-8 shrink-0 sm:w-12 ${rule}`} />}
    </p>
  );
}

/** Numbered circle used in step lists. */
export function StepNumber({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-[1.5px] border-[#8B6A3E] bg-white text-[13px] font-bold text-[#5A4030] ${className}`}
    >
      {children}
    </span>
  );
}
