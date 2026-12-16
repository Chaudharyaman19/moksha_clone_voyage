"use client";

import type { ReactElement } from "react";
import * as LucideIcons from "lucide-react";
import { imageOrFallback, textOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";

import { cldBg } from "@/lib/cloudinary";
interface IconProps {
  name: string;
  className?: string;
}

/* =========================================================
   CUSTOM ICONS
========================================================= */

const CustomIcon = ({
  name,
  className = "h-6 w-6",
}: IconProps): ReactElement | null => {
  if (!name) return null;

  const icons: Record<string, ReactElement> = {
    ShieldCheck: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 6 50 13v14c0 13-7 22-18 29-11-7-18-16-18-29V13L32 6Z" />
        <path d="m24 30 6 6 12-14" />
      </svg>
    ),

    Verification: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="12" y="10" width="32" height="43" rx="2" />
        <path d="M22 10V6h12v4" />

        <path d="m19 23 3 3 5-6" />
        <path d="M30 23h9" />

        <path d="m19 34 3 3 5-6" />
        <path d="M30 34h9" />

        <path d="m19 45 3 3 5-6" />
        <path d="M30 45h6" />

        <circle cx="46" cy="45" r="9" />
        <path d="m52 51 6 6" />
      </svg>
    ),

    Formalities: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 6h25l9 9v37H15Z" />
        <path d="M40 6v10h9" />

        <path d="M22 25h17" />
        <path d="M22 33h17" />
        <path d="M22 41h11" />

        <circle cx="44" cy="46" r="9" />
        <path d="M40 55 44 51l4 4 3-10" />
      </svg>
    ),

    Documentation: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 25h18l5 6h21l-4 23H14Z" />
        <path d="M16 25V13h21l8 8v10" />
        <path d="M37 13v9h8" />
      </svg>
    ),

    Privacy: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 6 51 13v14c0 13-7 22-19 29-12-7-19-16-19-29V13L32 6Z" />

        <rect x="24" y="30" width="16" height="14" rx="2" />
        <path d="M27 30v-5a5 5 0 0 1 10 0v5" />
      </svg>
    ),

    Lotus: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 43c-10-7-15-15-12-25 6 2 10 6 12 12 2-6 6-10 12-12 3 10-2 18-12 25Z" />
        <path d="M22 40c-8-2-13-7-14-15 7 0 13 3 17 8" />
        <path d="M42 40c8-2 13-7 14-15-7 0-13 3-17 8" />
        <path d="M16 46c5 2 10 3 16 3s11-1 16-3" />
        <path d="M24 49h16" />
      </svg>
    ),

    Body: (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 39h48" />
        <path d="M12 39v11" />
        <path d="M52 39v11" />
        <path d="M15 27h34c4 0 7 3 7 7v5H8v-5c0-4 3-7 7-7Z" />
        <path d="M20 27c2-5 7-8 12-8 7 0 12 3 15 8" />
        <path d="M22 23h20" />
      </svg>
    ),
  };

  // 1. Try custom SVG map first (case-insensitive check)
  const cleanName = name.toLowerCase().replace(/[-_\s]/g, "");
  const customKey = Object.keys(icons).find(
    (k) => k.toLowerCase() === cleanName
  );
  if (customKey) return icons[customKey];

  // 2. Normalise name to PascalCase: "book-open" -> "BookOpen"
  const pascalKey = name
    .split(/[-_\s]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join("");

  // 3. Admin aliases to Lucide icons
  const lucideAliases: Record<string, string> = {
    BookOpen:      "BookOpen",
    Document:      "FileText",
    DocumentCheck: "FileCheck",
    HeartHands:    "HandHeart",
    HeartHand:     "HandHeart",
    UsersRound:    "UsersRound",
    Users:         "Users",
    FamilyHands:   "Users",
    ElderlyCare:   "UserPlus",
    UnclaimedCase: "UserX",
    Clipboard:     "ClipboardList",
    Report:        "BarChart2",
    People:        "Users",
    Van:           "Truck",
    Fire:          "Flame",
    Priest:        "BookOpen",
    Policy:        "ScrollText",
    GiveIcon:      "HandHeart",
    ServeIcon:     "Heart",
    PartnerIcon:   "Handshake",
    Accountability:"ShieldCheck",
    Diya:          "Flame",
    Hands:         "HelpingHand",
    Ambulance:     "Truck",
    CheckCircle:   "CheckCircle2",
    Smile:         "Smile",
    Building:      "Building2",
    Shield:        "Shield",
    MapPin:        "MapPin",
    Scale:         "Scale",
    Eye:           "Eye",
    Globe:         "Globe",
  };

  const targetName = lucideAliases[pascalKey] || pascalKey;
  const LucideIcon = (LucideIcons as any)[targetName] || (LucideIcons as any)[pascalKey];
  if (LucideIcon) {
    return <LucideIcon className={className} strokeWidth={1.5} />;
  }

  return null;
};

/* =========================================================
   FEATURE DATA
========================================================= */

const features = [
  {
    icon: "Verification" as const,
    title: "Verification",
    text: "Support follows defined eligibility and case circumstances.",
  },
  {
    icon: "Formalities" as const,
    title: "Formalities",
    text: "Applicable permissions and procedures are respected.",
  },
  {
    icon: "Documentation" as const,
    title: "Documentation",
    text: "Cases and assistance are responsibly recorded.",
  },
  {
    icon: "Privacy" as const,
    title: "Privacy",
    text: "Beneficiary dignity comes before publicity.",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function ResponsibleSewa() {
  const section = useWebsiteSection("about-responsible-sewa");
  const activeFeatures = features.map((fallback, index) => {
    const item = (section?.items?.[index] ?? {}) as Record<string, any>;
    return {
      icon:  item.icon  || fallback.icon,
      title: item.title || fallback.title,
      text:  item.description || item.text || fallback.text,
    };
  });

  return (
    <section
      className="
        relative
        w-full
        overflow-hidden
        bg-[#F7F2E9]
        px-4
        py-[16px]
        sm:px-5
        lg:px-6
      "
    >
      <div
        className="
          relative
          mx-auto
          w-full
          max-w-[1344px]
          overflow-hidden
          rounded-[14px]
          border
          border-[#E2D5C3]
          bg-[#FBF7EF]
          shadow-[0_7px_22px_rgba(73,46,22,0.06)]
        "
      >
        {/* =====================================================
            MAIN HERO
        ====================================================== */}

        <div
          className="
            relative
            min-h-0
            overflow-hidden
            bg-[#FBF7EF]
            lg:min-h-[400px]
          "
        >
          {/* =================================================
              BACKGROUND IMAGE
              IMAGE LEFT SIDE TAK KHEENCHI HAI
          ================================================= */}

          <div
            className="
              pointer-events-none
              absolute
              inset-y-0
              right-0
              hidden
              w-[72%]
              bg-no-repeat
              lg:block
            "
            style={{
              backgroundImage:
                "url('https://res.cloudinary.com/dr8mld4i0/image/upload/f_auto,q_auto,w_1920/v1788164979/moksha-sewa/assets/about/our-story/response.jpg')",

              /*
                Full available image area fill karegi.
                Right side crop / empty space nahi.
              */
              backgroundSize: "100% 100%",
              backgroundPosition: "right center",
            }}
          />

          {/* =================================================
              LEFT CREAM FADE
              PEHLE SE CHOTA KIYA HAI,
              ISLIYE IMAGE LEFT TAK VISIBLE HAI
          ================================================= */}

          <div
            className="
              pointer-events-none
              absolute
              inset-y-0
              left-0
              z-[1]
              hidden
              w-[59%]
              lg:block
            "
            style={{
              background:
                "linear-gradient(90deg, #FBF7EF 0%, #FBF7EF 48%, rgba(251,247,239,0.98) 59%, rgba(251,247,239,0.84) 70%, rgba(251,247,239,0.44) 84%, rgba(251,247,239,0) 100%)",
            }}
          />

          {/* =================================================
              CENTER SOFT BLEND
          ================================================= */}

          <div
            className="
              pointer-events-none
              absolute
              inset-y-0
              left-[42%]
              z-[2]
              hidden
              w-[13%]
              bg-[#FBF7EF]/20
              blur-[18px]
              lg:block
            "
          />

          {/* =================================================
              LEFT CONTENT
          ================================================= */}

          <div
            className="
              relative
              z-10
              flex
              min-h-0
              w-full
              flex-col

              px-[28px]
              pb-[34px]
              pt-[42px]

              sm:px-[42px]

              lg:w-[55%]
              lg:min-h-[400px]
              lg:px-[58px]
              lg:pb-[24px]
              lg:pt-[30px]
            "
          >
            {/* =================================================
                LABEL
            ================================================= */}

            <div className="flex items-center gap-[10px] sm:gap-[12px]">
              <CustomIcon
                name="ShieldCheck"
                className="
                  h-[36px]
                  w-[36px]
                  shrink-0
                  text-[#AD7922]
                  sm:h-[49px]
                  sm:w-[49px]
                "
              />

              <span className="relative hidden h-px w-[30px] bg-[#C49B59] sm:block">
                <span
                  className="
                    absolute
                    -right-[2px]
                    -top-[2px]
                    h-[5px]
                    w-[5px]
                    rounded-full
                    bg-[#A87927]
                  "
                />
              </span>

              <span
                className="
                  whitespace-nowrap
                  text-[14px]
                  font-bold
                  uppercase
                  tracking-[0.08em]
                  text-[#064A38]
                  sm:text-[18px]
                  sm:tracking-[0.11em]
                "
              >
                {textOrFallback(section?.eyebrow, "Responsible Sewa", 60)}
              </span>

              <span className="relative hidden h-px w-[30px] bg-[#C49B59] sm:block">
                <span
                  className="
                    absolute
                    -left-[2px]
                    -top-[2px]
                    h-[5px]
                    w-[5px]
                    rounded-full
                    bg-[#A87927]
                  "
                />
              </span>
            </div>

            {/* =================================================
                HEADING - SLIGHTLY BIGGER
            ================================================= */}

            <h2
              className="
                mt-[10px]

                font-sans
                text-[24px]
                font-semibold
                leading-[1.05]

                sm:text-[30px]
              "
            >
              <span className="whitespace-pre-line">{textOrFallback(section?.title, "Compassion\nWith Accountability.", 150)}</span>
            </h2>

            {/* =================================================
                ORNAMENT
            ================================================= */}

            <div className="mt-[10px] flex items-center gap-[10px]">
              <span
                className="
                  h-px
                  w-[72px]
                  bg-gradient-to-r
                  from-[#C79546]
                  to-transparent
                "
              />

              <span
                className="
                  text-[27px]
                  leading-none
                  text-[#B78127]
                "
              >
                ❖
              </span>

              <span
                className="
                  h-px
                  w-[72px]
                  bg-gradient-to-l
                  from-[#C79546]
                  to-transparent
                "
              />
            </div>

            {/* =================================================
                DESCRIPTION - BIGGER
            ================================================= */}

            <p
              className="
                mt-[12px]
                max-w-[650px]
                whitespace-pre-line
                text-[17px]
                font-semibold
                leading-[1.5]

                text-[#34393C]

                sm:text-[21px]
                lg:text-[24px]
              "
            >
              {textOrFallback(section?.description, "At Moksha Sewa, every act of support is guided by responsibility, respect and the highest standards of ethical service.\n\nWe ensure that no one is left behind, working with deep empathy to provide dignity when it is needed most.", 2000)}
            </p>
          </div>

          {/* =================================================
              RIGHT MESSAGE CARD
          ================================================= */}

          <div
            className="
              absolute
              bottom-[12px]
              right-[30px]
              z-20

              hidden
              w-[205px]

              rounded-[16px]

              border
              border-[#E2D4C0]

              bg-[#FBF7EF]/95

              px-[24px]
              py-[18px]

              text-center

              shadow-[0_8px_22px_rgba(63,45,26,0.11)]

              backdrop-blur-[2px]

              lg:block
            "
          >
            <CustomIcon
              name="ShieldCheck"
              className="
                mx-auto
                h-[46px]
                w-[46px]
                text-[#0A4A3A]
              "
            />

            <p
              className="
                mt-[8px]
                whitespace-pre-line
                text-[16px]
                leading-[1.35]
                text-[#2F3434]
              "
            >
              {textOrFallback(section?.subtitle, "We serve with responsibility. Because dignity comes first.", 150)}
            </p>

            <span
              className="
                mx-auto
                mt-[10px]
                block
                h-[2px]
                w-[30px]
                bg-[#B98A36]
              "
            />
          </div>
        </div>

        {/* =====================================================
            MOBILE IMAGE
        ====================================================== */}

        <div
          className="
            relative
            h-[360px]
            w-full
            overflow-hidden
            bg-[#ECE3D6]
            max-lg:bg-cover!
            max-lg:bg-right!
            lg:hidden
          "
          style={{
            backgroundImage:
              `url("${cldBg(imageOrFallback(section?.image, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164979/moksha-sewa/assets/about/our-story/response.jpg"))}")`,
            backgroundSize: "100% 100%",
            backgroundPosition: "center center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div
            className="
              absolute
              inset-x-0
              top-0
              h-[90px]

              bg-gradient-to-b
              from-[#FBF7EF]
              to-transparent
            "
          />
        </div>

        {/* =====================================================
            FEATURE BAND
        ====================================================== */}

        <div
          className="
            relative
            z-30

            mx-[20px]
            -mt-[2px]

            overflow-hidden

            rounded-[13px]

            border
            border-[#DDD0BE]

            bg-[#FCF9F3]/95

            shadow-[0_7px_17px_rgba(64,45,26,0.055)]
          "
        >
          <div
            className="
              grid
              grid-cols-1

              md:grid-cols-2
              xl:grid-cols-4
            "
          >
            {activeFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className={`
                  relative

                  flex
                  min-h-[138px] max-md:flex-col max-md:gap-3 max-md:px-3 max-md:text-center

                  items-center

                  gap-[18px]

                  px-[24px]
                  py-[12px]

                  ${
                    index !== 0
                      ? "border-t border-[#DED1C0] sm:border-t-0 sm:border-l"
                      : ""
                  }

                  ${index === 2 ? "sm:border-l-0 xl:border-l" : ""}
                `}
              >
                {/* ICON CIRCLE */}

                <div
                  className="
                    flex
                    h-[92px]
                    w-[92px]
                    shrink-0

                    items-center
                    justify-center

                    rounded-full

                    bg-[#EAEDE7]

                    text-[#174D3E]
                  "
                >
                  <CustomIcon
                    name={feature.icon}
                    className="
                      h-[62px]
                      w-[62px]
                    "
                  />
                </div>

                {/* CONTENT */}

                <div className="min-w-0 flex-1">
                  <h3
                    className="
                      font-sans
                      text-[21px]
                      font-semibold
                      leading-[1.1]
                      text-[#0C4638]
                    "
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                    }}
                  >
                    {feature.title}
                  </h3>

                  <span
                    className="
                      mt-[8px]
                      block

                      h-[2px]
                      w-[44px]

                      bg-[#B88730]
                    "
                  />

                  <p
                    className="
                      mt-[10px]

                      text-[16px]
                      font-medium
                      leading-[1.4]

                      text-[#3A3E3E]
                    "
                  >
                    {feature.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* =====================================================
            BOTTOM TRUST STRIP
        ====================================================== */}

        <div
          className="
            mx-[20px]
            mb-[20px]
            mt-[10px]

            flex
            min-h-[58px]

            items-center

            rounded-[10px]

            bg-[#F1EFE9]

            px-[28px]
          "
        >
          <CustomIcon
            name="ShieldCheck"
            className="
              h-[42px]
              w-[42px]
              shrink-0
              text-[#164D3E]
            "
          />

          <span
            className="
              mx-[18px]
              h-[38px]
              w-px
              shrink-0
              bg-[#CABFAF]
            "
          />

          <p
            className="
              flex-1
              text-[16px]
              font-medium
              leading-[1.4]
              text-[#46504E]
            "
          >
            {textOrFallback(section?.bottomStatement, "Moksha Sewa is a Namo Gange Trust initiative. Every step we take is guided by responsibility, respect and humanity.", 600)}
          </p>

          <span
            className="
              mx-[18px]
              hidden
              h-[38px]
              w-px
              shrink-0
              bg-[#CABFAF]
              md:block
            "
          />

          <CustomIcon
            name="Lotus"
            className="
              hidden
              h-[47px]
              w-[47px]
              shrink-0
              text-[#B88A35]
              md:block
            "
          />
        </div>
      </div>
    </section>
  );
}