"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  Clock,
  FileText,
  UserRound,
} from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";

import {
  APPLICATION_STORAGE_KEY,
  Eyebrow,
  VOLUNTEER_IMAGES,
  VOLUNTEER_ROUTES,
  primaryButtonClass,
  type StoredApplication,
} from "./shared";

const NEXT_STEPS = [
  {
    title: "Application review",
    description: "We review your details and sewa preferences.",
  },
  {
    title: "Verification & orientation",
    description: "If your application progresses, our team will contact you.",
  },
  {
    title: "Approval & sewa assignment",
    description: "Start only after approval and a coordinator’s assignment.",
  },
];

function readStoredApplication(): StoredApplication | null {
  try {
    const raw = window.sessionStorage.getItem(APPLICATION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredApplication) : null;
  } catch {
    return null;
  }
}

export default function VolunteerApplicationReceived() {
  const [application, setApplication] = useState<StoredApplication | null>(
    null,
  );

  useEffect(() => {
    // sessionStorage only exists in the browser, so this has to run after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setApplication(readStoredApplication());
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-[#2C1810]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#FBF5EA]">
          <div className="relative aspect-[16/9] w-full lg:aspect-auto lg:absolute lg:inset-y-0 lg:right-[max(0px,calc(50%-640px))] lg:h-full lg:w-[500px] xl:w-[540px]">
            <Image
              src={VOLUNTEER_IMAGES.applicationReceived}
              alt="A Moksha Sewa volunteer coordinator smiling at her desk"
              fill
              priority
              unoptimized
              sizes="(min-width: 1280px) 540px, (min-width: 1024px) 500px, 100vw"
              className="object-cover object-[50%_35%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #FBF5EA 0%, rgba(251,245,234,0.85) 6%, rgba(251,245,234,0.3) 14%, rgba(251,245,234,0) 24%, rgba(251,245,234,0) 88%, #FBF5EA 100%)",
              }}
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#FBF5EA] to-transparent lg:hidden"
            />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-6 pt-5 sm:px-8 lg:min-h-[280px] lg:items-center lg:py-8 xl:min-h-[300px]">
            <div className="w-full max-w-[580px] lg:w-[56%]">
              <div className="flex flex-wrap items-center gap-3">
                <Eyebrow trail>Volunteer application</Eyebrow>
                <span className="inline-flex items-center rounded-full border border-[#C99A4B]/75 bg-white/75 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5A4030]">
                  Design Preview
                </span>
              </div>
              <h1 className="mt-2 text-[30px] font-extrabold leading-[1.08] text-[#2C1810] sm:text-[38px] xl:text-[42px]">
                Application received
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.55] text-[#5B4635] sm:text-[16.5px]">
                Thank you
                {application?.firstName ? `, ${application.firstName},` : ""}{" "}
                for offering your time to Moksha Sewa. Our team will review your
                application and contact you about the next steps.
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-7xl px-5 py-4 sm:px-8 lg:py-5">
          {/* Reference + status */}
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-3 rounded-[12px] border border-[#EBDCC7] bg-[#FBF5EA] px-5 py-3 sm:grid-cols-2 sm:gap-0">
              <div className="flex min-w-0 items-center gap-3.5 sm:justify-center sm:pr-6">
                <FileText
                  className="h-7 w-7 shrink-0 text-[#B76B16]"
                  strokeWidth={1.6}
                />
                <div className="min-w-0">
                  <p className="text-[12.5px] text-[#5B4635]">
                    Application reference
                  </p>
                  {application?.reference ? (
                    <p className="break-all text-[17px] font-extrabold tracking-wide text-[#2C1810]">
                      {application.reference}
                    </p>
                  ) : (
                    <p className="break-words text-[15px] font-bold text-[#2C1810]">
                      Shared in your confirmation email
                    </p>
                  )}
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-3.5 border-t border-[#E6D5BE] pt-3 sm:justify-center sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <Clock
                  className="h-7 w-7 shrink-0 text-[#B76B16]"
                  strokeWidth={1.6}
                />
                <div className="min-w-0">
                  <p className="text-[12.5px] text-[#5B4635]">
                    Application status
                  </p>
                  <p className="text-[17px] font-extrabold text-[#2C1810]">
                    Received · Pending review
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-1.5 text-center text-[12.5px] text-[#5B4635]">
              Receiving your application does not mean you are approved to start
              volunteering.
            </p>
          </div>

          {/* What happens next (own <section> so the site heading styler doesn't treat the card above as its label) */}
          <section aria-labelledby="next-steps-title">
            <div className="mt-4 flex items-center gap-4 sm:gap-5">
              <span aria-hidden className="h-[2px] flex-1 bg-[#C99A4B]/70" />
              <h2
                id="next-steps-title"
                className="shrink-0 text-center text-[22px] font-extrabold text-[#2C1810] sm:text-[26px]"
              >
                What happens next?
              </h2>
              <span aria-hidden className="h-[2px] flex-1 bg-[#C99A4B]/70" />
            </div>
            <ol className="mt-3.5 grid gap-3.5 md:grid-cols-3 md:gap-4">
              {NEXT_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex min-w-0 items-start gap-3 rounded-[10px] border border-[#EBDCC7] bg-white px-4 py-3 shadow-[0_6px_18px_rgba(90,64,48,0.05)]"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FBF0DC] text-[14px] font-extrabold text-[#5A4030]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden
                    className="w-[2px] self-stretch bg-[#C99A4B]"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold leading-snug text-[#2C1810]">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-[#5B4635]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* While you wait + help */}
          <div className="mt-5 grid gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:gap-0">
            <div className="min-w-0 lg:border-r lg:border-[#EBDCC7] lg:pr-8">
              <div className="flex items-center gap-3.5">
                <h2 className="shrink-0 text-[20px] font-extrabold text-[#2C1810] sm:text-[22px]">
                  While you wait
                </h2>
                <span aria-hidden className="h-[2px] flex-1 bg-[#C99A4B]/70" />
              </div>
              <ul className="mt-3.5 space-y-3">
                <li className="flex items-start gap-3">
                  <CircleCheck
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#B76B16]"
                    strokeWidth={1.7}
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#2C1810]">
                      No need to submit again.
                    </p>
                    <p className="text-[12.5px] text-[#5B4635]">
                      We’ve received your application and it’s in review.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <UserRound
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#B76B16]"
                    strokeWidth={1.7}
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#2C1810]">
                      Keep your contact details up to date.
                    </p>
                    <p className="text-[12.5px] text-[#5B4635]">
                      We’ll use them to reach you about the next steps.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="min-w-0 lg:pl-8">
              <div className="grid items-stretch gap-3 rounded-[12px] border border-[#EBDCC7] bg-white p-2 shadow-[0_6px_18px_rgba(90,64,48,0.05)] sm:grid-cols-[1.25fr_1fr] sm:p-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] sm:aspect-auto sm:min-h-[152px]">
                  <Image
                    src={VOLUNTEER_IMAGES.registration}
                    alt="A Moksha Sewa coordinator helping a family with their questions"
                    fill
                    quality={100}
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover object-[50%_20%]"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center px-2 py-2 sm:px-3">
                  <span
                    aria-hidden
                    className="block h-[2px] w-12 bg-[#C99A4B]"
                  />
                  <h3 className="mt-2.5 text-[16px] font-extrabold leading-snug text-[#2C1810] sm:text-[17.5px]">
                    Need help with your application?
                  </h3>
                  <Link
                    href={VOLUNTEER_ROUTES.contact}
                    className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#5A4030] underline underline-offset-4 hover:text-[#B76B16]"
                  >
                    Contact Moksha Sewa <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-center">
            <Link
              href={VOLUNTEER_ROUTES.landing}
              className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-[240px]`}
            >
              Back to Volunteer Page
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#73532F] via-[#8B6A3E] to-[#73532F] px-5 py-3 text-center text-[13px] font-medium text-white sm:text-[14px]">
          Moksha Sewa · A Namo Gange Trust initiative
        </div>
      </main>

      <Footer />
    </div>
  );
}
