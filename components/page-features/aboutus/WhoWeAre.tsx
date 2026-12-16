"use client";

import Image from "next/image";
import AccentTitle from "@/components/sections/shared/AccentTitle";
import { useLayoutEffect, useState } from "react";
import { FaHandHoldingHeart, FaRegHeart, FaShieldAlt, FaUsers } from "@/lib/icons/fa";
import { PiFlowerLotus, PiHandsPraying } from "@/lib/icons/pi";
import { imageOrFallback, itemOrFallback, textOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";

const values = [
  { title: "Compassion", caption: "At Every Step", icon: "Heart" },
  { title: "Integrity", caption: "In Every Action", icon: "Shield" },
  { title: "Respect", caption: "For Every Life", icon: "UsersRound" },
  { title: "Dignity", caption: "In Every Journey", icon: "Lotus" },
];

import * as LucideIcons from "lucide-react";

const CustomIcon = ({ name, className }: { name: string; className?: string }) => {
  if (!name) return null;
  
  // Custom Lotus SVG
  if (name.toLowerCase() === "lotus") {
    return (
      <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 43c-10-7-15-15-12-25 6 2 10 6 12 12 2-6 6-10 12-12 3 10-2 18-12 25Z" />
        <path d="M22 40c-8-2-13-7-14-15 7 0 13 3 17 8" />
        <path d="M42 40c8-2 13-7 14-15-7 0-13 3-17 8" />
        <path d="M16 46c5 2 10 3 16 3s11-1 16-3" />
        <path d="M24 49h16" />
      </svg>
    );
  }

  let lucideName = name.split("-").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join("");
  if (lucideName === "HeartHands") lucideName = "HeartHandshake";
  if (lucideName === "ShieldCheck") lucideName = "ShieldCheck";
  if (lucideName === "Users") lucideName = "Users";
  
  const Icon = (LucideIcons as any)[lucideName];
  if (Icon) return <Icon className={className} strokeWidth={2} />;
  return null;
};

function LeafDecoration({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 150" fill="none" aria-hidden="true">
      <path d="M4 145C25 112 38 79 47 42C51 25 60 11 75 2" stroke="#aeb49a" strokeWidth="2" />
      <path d="M36 83C18 78 7 68 3 52C20 52 34 62 39 75M45 51C31 43 26 31 29 17C43 22 51 33 49 45M29 105C14 105 5 98 0 86C14 84 26 91 32 99M51 31C51 17 58 7 70 1C73 14 66 26 54 34M42 66C55 54 68 51 80 56C72 69 59 75 44 72M33 97C47 87 60 86 72 93C61 105 48 109 35 104M21 124C33 116 45 116 55 123C45 133 33 136 22 131" fill="#d9ddcb" fillOpacity=".72" />
    </svg>
  );
}

// Artwork content spans ~4.6%..96.9% of the stage. Line it up with the home/hero content box
// (1440px -> 96..1344). The background photo stays full-bleed.
function useContentAlign() {
  const [t, setT] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const calc = () => {
      const vw = window.innerWidth;
      const stageW = Math.min(vw, 1774);
      const stageLeft = (vw - stageW) / 2;
      const box = vw >= 1280 && vw <= 1390 ? 1160 : Math.min(1280, vw - 56);
      const left = (vw - box) / 2 + 16;
      const srcW = stageW * (0.969 - 0.046);
      const fit = (vw - 2 * left) / srcW;
      if (fit < 0.9) { setT(undefined); return; }
      const scale = Math.min(1, fit);
      // transform-origin is the stage's left edge
      setT(`translateX(${(left - stageLeft - stageW * 0.046 * scale).toFixed(2)}px) scale(${scale.toFixed(4)})`);
    };
    calc();
    setReady(true);
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return { t, ready };
}

export default function WhoWeAre() {
  const section = useWebsiteSection("about-who-we-are");
  const { t: align, ready: alignReady } = useContentAlign();
  const activeValues = (section?.items?.length ? section.items : values.map(v => ({ title: v.title, description: v.caption })));
  const valueItems = activeValues.map((item, index) => {
    const itemObj = item as Record<string, any>;
    const fallback = values[index % values.length];
    return { 
      ...fallback, 
      title: itemObj.title || fallback.title, 
      caption: itemObj.caption || itemObj.description || fallback.caption,
      iconName: itemObj.icon || fallback.icon
    };
  });

  return (
    <section className="w-full overflow-hidden bg-[#faf4eb]" aria-labelledby="who-we-are-title">
      <div className="lg:hidden px-5 py-8 text-[#123d31]">
        <div className="mx-auto max-w-xl text-center">
          <PiFlowerLotus className="mx-auto h-8 w-8 text-[#c28b2c]" aria-hidden="true" />
          <div className="mt-3 flex items-center justify-center gap-3 text-[14px] font-semibold uppercase tracking-[0.14em] text-[#b47a20]">
            <span className="h-px flex-1 bg-[#d4aa63]" />
            <span className="shrink-0">{textOrFallback(section?.eyebrow, "WHO WE ARE", 60)}</span>
            <span className="h-px flex-1 bg-[#d4aa63]" />
          </div>
          <h2 id="who-we-are-title" className="mt-4 text-[26px] font-semibold leading-tight sm:text-[30px]">
            {textOrFallback(section?.title, "Moksha Sewa Is a Namo Gange Trust Initiative.", 150)}
          </h2>
          <div className="relative mt-5 md:aspect-[4/3] overflow-hidden rounded-[18px] border border-[#e1d0b6]">
            <Image
              src={imageOrFallback(section?.image, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165070/moksha-sewa/assets/about-reference/who-we-are-background-v2.png")}
              alt="cremation services in ghaziabad"
              fill
              sizes="(max-width: 640px) calc(100vw - 40px), 576px"
              className="phone-photo phone-crop [--crop:9/8] object-cover object-[68%_center]"
            />
          </div>
          <div className="mt-5 space-y-4 text-left text-[16px] leading-7 text-[#263830]">
            <article className="flex gap-3 rounded-[12px] bg-white/70 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f1e8d5] text-[#c58b26]">
                <FaHandHoldingHeart className="h-5 w-5" />
              </span>
              <p>
                {textOrFallback(section?.description, "Moksha Sewa is a dedicated humanitarian initiative of Namo Gange Trust, created to provide compassionate and responsible support for authorised unclaimed cases, people without family support, and verified families facing financial hardship.", 2000)}
              </p>
            </article>
            <article className="flex gap-3 rounded-[12px] bg-white/70 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f1e8d5] text-[#c58b26]">
                <FaUsers className="h-5 w-5" />
              </span>
              <p>
                {textOrFallback(section?.secondaryDescription, "The initiative operates under the guidance and institutional framework of Namo Gange Trust, bringing together volunteers, coordinators, service partners and compassionate citizens to support dignified final journeys.", 2000)}
              </p>
            </article>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-left text-[#34493f]">
            {valueItems.map(({ title, caption, iconName }) => (
              <div key={title} className="flex items-center gap-3 rounded-[10px] border border-[#e0cfb2] bg-[#fffaf2] p-3">
                <CustomIcon name={iconName} className="h-6 w-6 shrink-0 text-[#bd862a]" />
                <span className="text-[14px] leading-tight">
                  <span className="block font-semibold">{title}</span>{caption}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-4 rounded-[14px] bg-[#103f31] p-4 text-left text-white">
            <PiHandsPraying className="mt-1 h-8 w-8 shrink-0 text-[#d09a2d]" />
            <p className="text-[16px] leading-7">
              {textOrFallback(section?.bottomStatement, "Together, we ensure that no one is left without dignity, care and respect in their final journey.", 600)}
            </p>
          </div>
        </div>
      </div>

      <div data-no-accent className="relative mx-auto hidden aspect-[2.5/1] w-full max-w-[1774px] lg:block">
        <Image
          src={imageOrFallback(section?.image, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165070/moksha-sewa/assets/about-reference/who-we-are-background-v2.png")}
          alt="cremation services in ghaziabad"
          fill
          sizes="(min-width: 1774px) 1774px, 100vw"
          className="object-cover"
        />

        <LeafDecoration className="absolute -left-[.5%] -top-[1%] h-[25%] w-[8%] -rotate-[18deg] opacity-75" />
        <LeafDecoration className="absolute -bottom-[1%] -left-[1.4%] h-[47%] w-[10%] rotate-[4deg] opacity-75" />

        <div className="absolute inset-0" style={{ transformOrigin: "0 50%", transform: align, opacity: alignReady ? 1 : 0 }}>
        <div className="absolute left-[4.6%] top-[6.2%] flex w-[43%] flex-col items-center text-center text-[#123d31]">
          <PiFlowerLotus className="h-auto w-[5.2%] text-[#c28b2c]" aria-hidden="true" />

          <div className="mt-[1.1%] flex w-[68%] items-center gap-[3%] text-[clamp(10px,1.38vw,24px)] font-semibold tracking-[0.16em] text-[#b47a20]">
            <span className="h-px flex-1 bg-[#d4aa63]" />
            <span className="whitespace-nowrap">{textOrFallback(section?.eyebrow, "WHO WE ARE", 60)}</span>
            <span className="h-px flex-1 bg-[#d4aa63]" />
          </div>

          <h2 id="who-we-are-title" style={{ color: "#21130D" }} className="about-h2-home mt-[2.2%] font-sans text-[24px] font-semibold leading-[1.05] sm:text-[30px]">
            <span className="block whitespace-nowrap">
              <AccentTitle text={textOrFallback(section?.title, "Moksha Sewa Is a Namo Gange Trust Initiative.", 150).replace(/\s*\n\s*/g, " ")} accent="Namo Gange Trust Initiative." />
            </span>
          </h2>

          <div className="mt-[3.2%] flex w-[38%] items-center gap-[5%] text-[#c38c2b]">
            <span className="h-px flex-1 bg-[#d4aa63]" />
            <PiFlowerLotus className="w-[8%]" />
            <span className="h-px flex-1 bg-[#d4aa63]" />
          </div>
        </div>

        <div className="absolute left-[6.45%] top-[37.5%] w-[34.5%] text-[#263830]">
          <article className="grid grid-cols-[14%_1fr] items-start gap-[4%]">
            <div className="grid aspect-square place-items-center rounded-full bg-[#f1e8d5] text-[#c58b26]">
              <FaHandHoldingHeart className="h-auto w-[53%]" />
            </div>
            <p className="border-l border-[#d9a957] pl-[4%] text-[clamp(9px,1.12vw,20px)] leading-[1.48]">
              {textOrFallback(section?.description, "Moksha Sewa is a dedicated humanitarian initiative of Namo Gange Trust, created to provide compassionate and responsible support for authorised unclaimed cases, people without family support, and verified families facing financial hardship.", 2000)}
            </p>
          </article>

          <article className="mt-[3.5%] grid grid-cols-[14%_1fr] items-start gap-[4%]">
            <div className="grid aspect-square place-items-center rounded-full bg-[#f1e8d5] text-[#c58b26]">
              <FaUsers className="h-auto w-[51%]" />
            </div>
            <p className="border-l border-[#d9a957] pl-[4%] text-[clamp(9px,1.12vw,20px)] leading-[1.48]">
              {textOrFallback(section?.secondaryDescription, "The initiative operates under the guidance and institutional framework of Namo Gange Trust, bringing together volunteers, coordinators, service partners and compassionate citizens to support dignified final journeys.", 2000)}
            </p>
          </article>
        </div>

        <div className="absolute left-[6.4%] top-[90%] flex w-[35.4%] items-center text-[#34493f]">
          {valueItems.map(({ title, caption, iconName }, index) => (
            <div key={title} className={`flex flex-1 items-center gap-[8%] px-[2.5%] ${index ? "border-l border-[#d2bd97]" : ""}`}>
              <CustomIcon name={iconName} className="h-[25px] w-[25px] shrink-0 text-[#bd862a]" />
              <span className="whitespace-nowrap text-[clamp(7px,.82vw,15px)] leading-[1.25]">
                <span className="block">{title}</span>{caption}
              </span>
            </div>
          ))}
        </div>

        <div className="absolute left-[57.5%] top-[10.5%] flex w-[14%] flex-col items-center text-center">
          <Image src={imageOrFallback(section?.logoImage, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788165236/moksha-sewa/assets/logo-moksha-seva.png")} alt="Moksha Sewa" width={200} height={160} className="h-auto w-[31%] mix-blend-multiply" />
          <p className="mt-[-1%] font-sans text-[clamp(9px,1.15vw,20px)] font-semibold text-[#183d3b]">{textOrFallback(section?.supportTitle, "MOKSHA SEWA", 40)}</p>
          <p className="text-[clamp(6px,.7vw,12px)] text-[#b47a20]">{textOrFallback(section?.supportDescription, "A Namo Gange Trust Initiative", 60)}</p>
          <span className="mt-[3%] h-px w-[33%] bg-[#c79536]" />
        </div>

        <div className="absolute bottom-[3.2%] left-[51.1%] flex h-[12.5%] w-[45.8%] items-center rounded-[1.8vw] bg-[#103f31]/95 px-[5%] text-white shadow-[0_4px_7px_rgba(0,0,0,.25)]">
          <PiHandsPraying className="h-auto w-[8%] shrink-0 text-[#d09a2d]" />
          <div className="ml-[5%] border-l border-[#c59a48] pl-[5%] text-[clamp(8px,1.05vw,18px)] leading-[1.45]">
            {textOrFallback(section?.bottomStatement, "Together, we ensure that no one is left without dignity, care and respect in their final journey.", 600)}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
