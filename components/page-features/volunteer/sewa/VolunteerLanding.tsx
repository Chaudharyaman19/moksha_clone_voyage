"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HandHeart, Landmark, Plus, Minus, Users } from "lucide-react";

import Topbar from "@/components/layout/topbar/Topbar";
import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/Footer/FooterNew";

import {
  Eyebrow,
  StepNumber,
  VOLUNTEER_IMAGES,
  VOLUNTEER_ROUTES,
  outlineButtonClass,
  primaryButtonClass,
} from "./shared";

const WHO_WE_SUPPORT = [
  {
    icon: Landmark,
    title: "Unclaimed cases",
    description: "We work with the relevant authorities to help arrange respectful last rites.",
  },
  {
    icon: Users,
    title: "People without support",
    description: "We help make the arrangements when no one is available to take responsibility.",
  },
  {
    icon: HandHeart,
    title: "Families facing financial hardship",
    description: "We help with essential arrangements when the cost is beyond a family’s means.",
  },
];

const WHAT_YOU_DO = [
  {
    title: "Connect families to support",
    description: "Refer families who need help with last rites to the Moksha Sewa team.",
  },
  {
    title: "Help with local arrangements",
    description: "Support transport, cremation supplies or on-site coordination as assigned by the team.",
  },
  {
    title: "Support dignified last rites",
    description: "Flag cases involving unclaimed bodies so Moksha Sewa can coordinate with the relevant authorities.",
  },
];

const JOIN_STEPS = [
  {
    title: "Apply",
    description: "Complete the volunteer form with your contact details, city or PIN code, preferred roles and availability.",
  },
  {
    title: "Team review",
    description: "We’ll get in touch to discuss your interests, availability and suitable roles.",
  },
  {
    title: "Orientation",
    description: "Learn what your role involves, how to support families respectfully and whom to contact for guidance.",
  },
  {
    title: "Start your sewa",
    description: "Begin when a suitable assignment is available. The team will coordinate your first steps.",
  },
];

const FAQS: { question: string; answer: string }[] = [
  {
    question: "Who can apply?",
    answer:
      "Anyone aged 18 or above who wants to support grieving families and dignified last rites in their own city, district or neighbourhood can apply.",
  },
  {
    question: "Do I need experience?",
    answer:
      "No prior experience is needed. Our team provides orientation and guidance. If you have professional skills such as counselling, coordination, legal or medical expertise, you can mention them in the form.",
  },
  {
    question: "Can I serve locally?",
    answer:
      "Yes. You serve in your own city, district or neighbourhood, while Moksha Sewa guides you and coordinates the response.",
  },
  {
    question: "Is fieldwork required?",
    answer:
      "No. Along with field sewa, you can choose helpline and case support, community and digital outreach or professional sewa. Select the roles that suit you.",
  },
  {
    question: "How much time is needed?",
    answer:
      "Give whatever time you can. Tell us your availability (weekdays, weekends, on call or remote) and the team will keep it in mind when suggesting assignments.",
  },
  {
    question: "What happens after I apply?",
    answer:
      "Our team reviews your application and contacts you to discuss your interests, availability and suitable roles, followed by verification and orientation.",
  },
  {
    question: "Is orientation provided?",
    answer:
      "Yes. Orientation covers what your role involves, how to support families respectfully and whom to contact for guidance.",
  },
  {
    question: "Can I choose my role?",
    answer:
      "Yes. Select your preferred role and sewa interests in the form. The team considers them when suggesting suitable assignments.",
  },
  {
    question: "How do I refer a family?",
    answer:
      "Once you are a volunteer, refer the family to your coordinator. Anyone can also reach the Moksha Sewa team directly through the Contact Us page or the 24x7 helpline +91 92201 47229.",
  },
  {
    question: "Who coordinates my sewa?",
    answer:
      "The Moksha Sewa team. Your coordinator guides each assignment, and you begin only after approval and orientation.",
  },
];

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();

  return (
    <div className="relative overflow-hidden rounded-[10px] border border-[#EFE2D0] bg-white shadow-[0_6px_16px_rgba(90,64,48,0.06)]">
      <span aria-hidden className="absolute bottom-2.5 left-0 top-2.5 w-[3.5px] rounded-r-full bg-[#C99A4B]" />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex min-h-[50px] w-full items-center justify-between gap-3 py-2.5 pl-5 pr-3.5 text-left"
      >
        <span className="text-[14.5px] font-semibold leading-snug text-[#2C1810] sm:text-[15px]">{question}</span>
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px] border-[#C99A4B] text-[#B76B16]">
          {open ? <Minus className="h-3 w-3" strokeWidth={2.8} /> : <Plus className="h-3 w-3" strokeWidth={2.8} />}
        </span>
      </button>
      <div id={panelId} hidden={!open} className="px-5 pb-3 text-[14px] leading-relaxed text-[#5B4635]">
        {answer}
      </div>
    </div>
  );
}

export default function VolunteerLanding() {
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const firstColumn = FAQS.slice(0, 5);
  const secondColumn = FAQS.slice(5);

  const toggleFaq = (question: string) => {
    setOpenFaq((current) => (current === question ? null : question));
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-[#2C1810]">
      <Topbar />
      <Navbar />

      <main data-stage data-no-accent className="pt-[112px]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[#FBF5EA]">
          {/* Photo: stacked on mobile, clean right-anchored frame on desktop with narrow edge blend */}
          <div className="relative h-[270px] w-full sm:h-[340px] max-md:h-auto max-md:aspect-[1376/768] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
            <Image
              src={VOLUNTEER_IMAGES.landingHero}
              alt="Moksha Sewa volunteer holding the hands of an elderly woman and listening to her"
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover object-[50%_20%]"
            />
            <div
              aria-hidden
              className="absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(90deg, #FBF5EA 0%, rgba(251,245,234,0.85) 5%, rgba(251,245,234,0.35) 11%, rgba(251,245,234,0) 18%)",
              }}
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#FBF5EA] to-transparent lg:hidden" />
          </div>

          <div className="relative mx-auto flex w-full max-w-7xl px-5 pb-8 pt-6 sm:px-8 lg:min-h-[460px] lg:items-center lg:py-12 xl:min-h-[500px]">
            <div className="w-full max-w-[540px] lg:w-[46%]">
              <Eyebrow>Volunteer with Moksha Sewa</Eyebrow>
              <h1 className="mt-2 text-[34px] font-extrabold leading-[1.08] tracking-[-0.015em] text-[#2C1810] sm:text-[42px] xl:text-[46px]">
                Give your time.
                <br />
                Help someone say goodbye.
              </h1>
              <p className="mt-3 max-w-[490px] text-[16.5px] leading-[1.55] text-[#5B4635] sm:text-[18.5px]">
                Help arrange dignified last rites for those who have no one to do so, and stand beside families facing loss
                and financial hardship.
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <Link href={VOLUNTEER_ROUTES.register} className={primaryButtonClass}>
                  Become a Moksha Sewa Volunteer
                </Link>
                <a href="#sewa-roles" className={outlineButtonClass}>
                  Explore Sewa Roles
                </a>
              </div>
              <p className="mt-3 text-[14px] text-[#7A6553] sm:text-[15px]">Our team will guide you through every step after you apply.</p>
            </div>
          </div>
        </section>

        {/* ── About Moksha Sewa ───────────────────────────────── */}
        <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-9 lg:py-10">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.05fr] lg:gap-9">
            <div className="min-w-0">
              <Eyebrow>About Moksha Sewa</Eyebrow>
              <h2 className="mt-1.5 text-[30px] font-extrabold leading-[1.08] text-[#2C1810] sm:text-[36px]">
                Every farewell
                <br className="hidden sm:block" /> deserves dignity.
              </h2>
              <p className="mt-2.5 max-w-[520px] text-[15px] leading-[1.58] text-[#5B4635] sm:text-[16px]">
                At a time of loss, no one should have to face the arrangements alone. Moksha Sewa is a humanitarian initiative
                of Namo Gange Trust that helps people receive dignified last rites.
              </p>
              <h3 className="mt-4 text-[18px] font-bold text-[#2C1810] sm:text-[19.5px]">What the support can include</h3>
              <p className="mt-1.5 max-w-[520px] text-[15px] leading-[1.58] text-[#5B4635] sm:text-[16px]">
                Depending on the circumstances, our team helps coordinate transport, cremation, essential ritual materials and
                guidance on related rites.
              </p>
            </div>

            <div className="min-w-0 rounded-[16px] border border-[#EBDCC7] bg-[#FBF5EA] p-5 sm:p-6">
              <h3 className="text-[22px] font-bold text-[#2C1810] sm:text-[24px]">Who we support</h3>
              <ul className="mt-3 divide-y divide-[#E6D5BE]">
                {WHO_WE_SUPPORT.map(({ icon: Icon, title, description }) => (
                  <li key={title} className="flex items-start gap-3.5 py-3 first:pt-0 last:pb-0">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border border-[#EFE2D0] bg-white text-[#5A4030] shadow-[0_3px_10px_rgba(90,64,48,0.06)]">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[16px] font-bold leading-snug text-[#2C1810] sm:text-[17px]">{title}</h4>
                      <p className="mt-0.5 text-[14px] leading-[1.45] text-[#5B4635] sm:text-[14.5px]">{description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 grid gap-4 rounded-[14px] bg-gradient-to-r from-[#2C1810] via-[#3D2617] to-[#5A3B22] px-5 py-4 text-white shadow-[0_14px_30px_rgba(44,24,16,0.2)] sm:px-6 md:grid-cols-[0.9fr_1fr_1fr] md:items-center md:gap-0">
            <h3 className="text-[18.5px] font-bold leading-snug text-white md:pr-5 lg:text-[20px]">How we connect you to sewa</h3>
            <div className="min-w-0 border-t border-white/20 pt-3 md:border-l md:border-t-0 md:px-6 md:pt-0">
              <h4 className="text-[16px] font-bold text-[#F4C46A]">You apply</h4>
              <p className="mt-0.5 text-[14px] leading-[1.45] text-[#F3E7D6]">
                Share your city, sewa interests and availability through the volunteer form.
              </p>
            </div>
            <div className="min-w-0 border-t border-white/20 pt-3 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <h4 className="text-[16px] font-bold text-[#F4C46A]">Moksha Sewa</h4>
              <p className="mt-0.5 text-[14px] leading-[1.45] text-[#F3E7D6]">
                Handles registration, orientation and volunteer coordination.
              </p>
            </div>
          </div>
        </section>

        {/* ── Chairman's message ───────────────────────────────── */}
        <section className="overflow-hidden border-t border-[#EFE2D0]/70 bg-white">
          <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 pt-5 sm:px-8 lg:grid-cols-[1.42fr_0.9fr] lg:items-stretch lg:gap-8 lg:pt-6">
            <div className="min-w-0 pb-6 lg:pb-8">
              <Eyebrow>Chairman’s message</Eyebrow>
              <h2 className="mt-1.5 text-[28px] font-extrabold leading-[1.1] text-[#2C1810] sm:text-[34px]">
                Let your sewa be a prayer.
              </h2>
              <p className="mt-2 text-[16px] font-bold text-[#5A4030] sm:text-[17px]">Namo Gange Namaskar.</p>
              <div className="mt-2.5 space-y-2.5 text-[14.5px] leading-[1.6] text-[#5B4635] sm:text-[15.5px]">
                <p>
                  For me, sewa is a form of prayer. We may not know the name or story of a person for whom no one comes
                  forward, but we can still honour their life with a dignified farewell. When a family is grieving, helping
                  with even one practical arrangement can ease a burden they should not have to carry alone.
                </p>
                <p>
                  Through Moksha Sewa, I invite you to offer some of your time in your own community. You may help a family
                  understand what needs to be done, coordinate with our team, or listen to someone who calls for help. If you
                  are new to this work, our team will guide you.
                </p>
                <p>
                  Whatever time you can give, offer it with humility and compassion. To stand beside someone in a difficult
                  moment is itself an act of prayer.
                </p>
              </div>
              <span aria-hidden className="mt-4 block h-[2.5px] w-16 rounded-full bg-[#C99A4B]" />
              <p className="mt-2.5 text-[19px] font-extrabold text-[#2C1810] sm:text-[21px]">Vijay Sharma</p>
              <p className="text-[14px] font-semibold text-[#5A4030]">Chairman, Namo Gange Trust</p>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-[360px] lg:mx-0 lg:ml-auto lg:aspect-auto lg:max-w-[430px] lg:self-stretch">
              <Image
                src={VOLUNTEER_IMAGES.chairman}
                alt="Vijay Sharma, Chairman, Namo Gange Trust"
                fill
                unoptimized
                sizes="(min-width: 1024px) 430px, 85vw"
                className="object-contain object-bottom lg:object-right-bottom"
              />
            </div>
          </div>
        </section>

        {/* ── Why volunteer locally / What will you do ─────────── */}
        <section id="sewa-roles" className="relative scroll-mt-28 overflow-hidden bg-gradient-to-br from-[#2C1810] via-[#3A2416] to-[#4E321D] text-white">
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-[#C99A4B]/12 blur-3xl" />
          <div className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-9 lg:py-10">
            <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:items-stretch lg:gap-0">
              <div className="min-w-0 lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-white/20 lg:pr-9">
                <div>
                  <Eyebrow tone="dark" lead>
                    Volunteer with Moksha Sewa
                  </Eyebrow>
                  <h2 className="mt-2.5 text-[28px] font-extrabold leading-[1.1] text-white sm:text-[34px]">Why volunteer locally?</h2>
                  <p className="mt-2.5 text-[17px] font-bold leading-snug text-[#FFF6E8] sm:text-[18.5px]">
                    Serve in your own city, district or neighbourhood.
                  </p>
                </div>
                <p className="mt-3 text-[15px] leading-[1.62] text-[#EADCC8] sm:text-[16px]">
                  When a family cannot afford last rites, or when someone dies with no one to claim them, you can help Moksha
                  Sewa respond with dignity. Your presence in your local area helps ensure that timely support reaches
                  grieving families and forgotten individuals without delay, from sharing verified cases with our coordinators
                  to assisting with local logistics, transport, or cremation arrangements—every small act of sewa brings
                  comfort, respect, and peace during life’s most difficult hour.
                </p>
              </div>

              <div className="min-w-0 lg:pl-9">
                <h2 className="text-[28px] font-extrabold leading-[1.1] text-white sm:text-[34px]">What will you do?</h2>
                <ol className="mt-4 space-y-2.5">
                  {WHAT_YOU_DO.map((item, index) => (
                    <li
                      key={item.title}
                      className="flex items-stretch gap-4 rounded-[10px] border border-[#C99A4B]/35 bg-white/[0.05] px-4 py-3 backdrop-blur-sm"
                    >
                      <span className="flex w-8 shrink-0 items-center text-[20px] font-extrabold text-[#F4C46A]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span aria-hidden className="w-px shrink-0 bg-white/25" />
                      <div className="min-w-0">
                        <h3 className="text-[16.5px] font-bold leading-snug text-white sm:text-[17.5px]">{item.title}</h3>
                        <p className="mt-0.5 text-[14px] leading-[1.45] text-[#EADCC8] sm:text-[14.5px]">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <p className="mt-6 border-t border-white/20 pt-3.5 text-[15px] font-semibold text-[#F4C46A] sm:text-[16px]">
              You serve locally. Moksha Sewa guides you and coordinates the response.
            </p>
          </div>
        </section>

        {/* ── How to join ───────────────────────────────────────── */}
        <section className="bg-white">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 py-8 sm:px-8 sm:py-9 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch lg:gap-8 lg:py-10">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] border border-[#EFE2D0] lg:aspect-auto lg:h-full lg:min-h-[340px]">
              <Image
                src={VOLUNTEER_IMAGES.howToJoin}
                alt="A Moksha Sewa coordinator guiding two new volunteers through their notes"
                fill
                unoptimized
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover object-center"
              />
            </div>

            <div className="min-w-0 flex flex-col justify-center">
              <Eyebrow lead>Volunteer with Moksha Sewa</Eyebrow>
              <h2 className="mt-1.5 text-[28px] font-extrabold leading-[1.1] text-[#2C1810] sm:text-[34px]">How to join Moksha Sewa</h2>
              <p className="mt-1.5 text-[14.5px] leading-[1.52] text-[#5B4635] sm:text-[15.5px]">
                Tell us where you’d like to serve and when you’re available. Our team will guide you through the next steps.
              </p>

              <ol className="mt-4">
                {JOIN_STEPS.map((step, index) => (
                  <li key={step.title} className="relative flex gap-3.5 pb-2.5 last:pb-0">
                    {index < JOIN_STEPS.length - 1 && (
                      <span aria-hidden className="absolute bottom-0 left-[17px] top-9 w-[2px] bg-[#E2CBA6]" />
                    )}
                    <StepNumber>{String(index + 1).padStart(2, "0")}</StepNumber>
                    <div className="min-w-0 flex-1 border-b border-[#EFE2D0] pb-2.5 pt-0.5 last:border-b-0">
                      <h3 className="text-[16.5px] font-bold text-[#2C1810] sm:text-[17.5px]">{step.title}</h3>
                      <p className="mt-0.5 text-[14px] leading-[1.48] text-[#5B4635] sm:text-[14.5px]">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div>
                <Link href={VOLUNTEER_ROUTES.register} className={`${primaryButtonClass} mt-4 w-full sm:w-auto`}>
                  Become a Moksha Sewa Volunteer
                </Link>
                <p className="mt-2 text-[13.5px] text-[#7A6553]">Every application is reviewed by the Moksha Sewa team.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQs ─────────────────────────────────────────────── */}
        <section className="border-t border-[#EFE2D0]/70 bg-[#FFFCF7]">
          <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-9 lg:py-10">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3.5">
                <span aria-hidden className="h-px w-10 bg-[#C99A4B] sm:w-24" />
                <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-[#B76B16] sm:text-[13px]">Before you apply</p>
                <span aria-hidden className="h-px w-10 bg-[#C99A4B] sm:w-24" />
              </div>
              <h2 className="mt-1.5 text-[28px] font-extrabold leading-[1.1] text-[#2C1810] sm:text-[34px]">Volunteer FAQs</h2>
              <p className="mt-1.5 text-[14.5px] text-[#5B4635] sm:text-[15.5px]">
                Find answers to common questions about volunteering with Moksha Sewa.
              </p>
            </div>

            <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-[1fr_1fr_0.92fr] lg:gap-5">
              <div className="flex min-w-0 flex-col gap-2.5">
                {firstColumn.map((faq) => (
                  <FaqItem
                    key={faq.question}
                    {...faq}
                    open={openFaq === faq.question}
                    onToggle={() => toggleFaq(faq.question)}
                  />
                ))}
              </div>
              <div className="flex min-w-0 flex-col gap-2.5">
                {secondColumn.map((faq) => (
                  <FaqItem
                    key={faq.question}
                    {...faq}
                    open={openFaq === faq.question}
                    onToggle={() => toggleFaq(faq.question)}
                  />
                ))}
              </div>
              <div className="flex min-w-0 flex-col items-center gap-3 lg:-mt-28 lg:h-[calc(100%+7rem)] lg:justify-between">
                <div className="relative aspect-[4/3] w-full max-w-[380px] overflow-hidden rounded-[12px] lg:aspect-auto lg:min-h-0 lg:w-full lg:max-w-none lg:flex-1">
                  <Image
                    src={VOLUNTEER_IMAGES.faq}
                    alt="A Moksha Sewa volunteer coordinator smiling at a desk"
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 30vw, 90vw"
                    className="object-cover object-top"
                  />
                </div>
                <Link href={VOLUNTEER_ROUTES.register} className={`${primaryButtonClass} w-full max-w-[260px] shrink-0`}>
                  Become a Volunteer
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
