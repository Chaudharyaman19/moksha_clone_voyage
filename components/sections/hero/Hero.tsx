"use client";

import Image, { getImageProps } from "next/image";
import { ComponentType, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaChevronLeft,
  FaChevronRight,
  FaLandmark,
  FaShieldAlt,
  FaSmile,
  FaUsers,
  FaPrayingHands,
  FaHandHoldingHeart,
  FaEnvelope,
  FaHeart,
  FaStar,
  FaCheckCircle,
  FaInfoCircle,
} from "@/lib/icons/fa";
import { FiActivity } from "react-icons/fi";
import { PiFlowerLotus } from "@/lib/icons/pi";
import { Layers, MapPin, Phone } from "lucide-react";
import { imageOrFallback, itemOrFallback, textOrFallback, useWebsiteSection } from "@/components/website/WebsiteContentContext";
import { isBannerScheduleActive, type LandingSectionItem, type ScheduledBannerItem } from "@/lib/landingContent";

function AnimatedNumber({ endString }: { endString: string }) {
  const shouldAnimate = !/[^0-9,%+]/.test(endString);
  const end = parseInt(endString.replace(/,/g, "").replace(/\D/g, ""), 10);
  const suffix = endString.replace(/[0-9,]/g, "");
  const formatComma = endString.includes(",");
  const textRef = useRef<HTMLSpanElement>(null);

  const format = useCallback(
    (value: number) => `${formatComma && end > 999 ? value.toLocaleString("en-IN") : value}${suffix}`,
    [end, formatComma, suffix],
  );

  // Writes the text straight to the DOM instead of setState per frame, so the 2s count-up doesn't re-render Hero ~120 times during page load.
  useEffect(() => {
    if (!shouldAnimate) return;

    let startTimestamp: number | null = null;
    let frame = 0;
    const duration = 2000;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      if (textRef.current) textRef.current.textContent = format(Math.floor(easeProgress * end));

      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      }
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [end, shouldAnimate, format]);

  if (!shouldAnimate) {
    return <span>{endString}</span>;
  }

  return (
    <span ref={textRef} suppressHydrationWarning>
      {format(0)}
    </span>
  );
}

type StatItem = {
  value: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
};

function MissionStatsBand({ stats }: { stats: StatItem[] }) {
  return (
    <div className="w-full border-b border-[#73532F] bg-gradient-to-r from-[#8B6A3E] via-[#9C794C] to-[#8B6A3E] py-1 shadow-md">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 md:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={`hero-stat-${index}`}
              className={`group/stat flex items-center justify-center gap-3 px-4 py-1.5 ${
                index > 0 ? "border-t border-white/20 md:border-t-0 md:border-l md:border-white/20" : ""
              }`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover/stat:scale-110 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2)]">
                <Icon className="h-4 w-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[17px] font-medium leading-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] lg:text-[19px]">
                  <AnimatedNumber endString={stat.value} />
                </div>
                {stat.label && (
                  <div className="mt-1 max-w-[120px] text-[16px] font-medium leading-tight tracking-[0.02em] text-white/90 lg:max-w-none lg:text-[16px]">
                    {stat.label}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type SlideContent = {
  heading: string[];
  headingHighlight?: string;
  description: string;
  descriptionHighlight?: string;
  alt: string;
  showMissionExtras?: boolean;
  familySupportLayout?: boolean;
  journeyPrayerLayout?: boolean;
  volunteerImpactLayout?: boolean;
  /** Slide's "Show left-side text & buttons" is OFF: show only the banner image. */
  imageOnly?: boolean;
  primaryButton?: {
    label: string;
    href: string;
  };
  secondaryButton?: {
    label: string;
    href: string;
  };
};

function formatBannerHref(href?: string): string | undefined {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("www.")) {
    return `https://${trimmed}`;
  }
  return `/${trimmed}`;
}

function splitHeading(title: string): string[] {
  if (!title) return ["Dignity in Every", "Final Journey"];
  if (title.includes("\n")) {
    return title.split("\n").map((s) => s.trim()).filter(Boolean);
  }
  if (title.includes("Every ")) {
    return title.split(/(?<=Every) /).map((s) => s.trim()).filter(Boolean);
  }
  const words = title.trim().split(/\s+/);
  if (words.length >= 4) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }
  return [title];
}

export default function Hero() {
  const websiteSection = useWebsiteSection("hero");

  // Schedules depend on the current time, and the server HTML can be minutes old (cached), so the
  // server and the first browser render must agree: both show only always-on content. Scheduled
  // banners / slides are switched in right after hydration (prevents a hydration mismatch).
  const [scheduleReady, setScheduleReady] = useState(false);
  useEffect(() => {
    setScheduleReady(true);
  }, []);

  const hasAnySchedule = useMemo(() => {
    if (websiteSection?.scheduledBannerEnabled) return true;
    if (Array.isArray(websiteSection?.scheduledBanners) && websiteSection.scheduledBanners.some((b) => b.enabled !== false)) return true;
    if (Array.isArray(websiteSection?.slides) && websiteSection.slides.some((s) => s.scheduledEnabled)) return true;
    return false;
  }, [websiteSection]);

  // Only poll schedule status (every 30s) when a schedule is actually configured, avoiding needless 2s Hero re-renders.
  const [scheduleTick, setScheduleTick] = useState(0);
  useEffect(() => {
    if (!hasAnySchedule) return;
    const timer = setInterval(() => {
      setScheduleTick((prev) => prev + 1);
    }, 30000);
    return () => clearInterval(timer);
  }, [hasAnySchedule]);

  const isSlideActiveNow = useCallback((slide: any): boolean => {
    if (!slide?.scheduledEnabled) return true;
    if (!scheduleReady) return false;
    return isBannerScheduleActive({
      enabled: slide.scheduledEnabled,
      startDate: slide.startDate,
      endDate: slide.endDate,
      startTime: slide.startTime,
      endTime: slide.endTime,
      activeDays: slide.activeDays,
    });
  }, [scheduleTick, scheduleReady]);

  const isSectionBannerActive = useMemo(() => {
    if (!scheduleReady) return false;
    return isBannerScheduleActive({
      enabled: websiteSection?.scheduledBannerEnabled,
      startDate: websiteSection?.scheduledBannerStartDate,
      endDate: websiteSection?.scheduledBannerEndDate,
      startTime: websiteSection?.scheduledBannerStartTime,
      endTime: websiteSection?.scheduledBannerEndTime,
    });
  }, [websiteSection, scheduleTick, scheduleReady]);

  const fallbackImages = useMemo(
    () => [
      "/hero-images/hero-essentials-sewa.jpg",
      "/hero-images/hero-ghat-v2.jpg",
      "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164948/moksha-sewa/hero-images/image2.png",
      "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164950/moksha-sewa/hero-images/image3.png",
      "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164954/moksha-sewa/hero-images/image7.png",
      "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164955/moksha-sewa/hero-images/image8.png",
      "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164966/moksha-sewa/hero-images/volunteer-impact-v2.png",
    ],
    [],
  );

  const fallbackSlides = useMemo<SlideContent[]>(
    () => [
      {
        heading: ["When a Family Needs Help,", "We Arrange the Essentials"],
        headingHighlight: "We Arrange the Essentials",
        description:
          "We help eligible families in Delhi NCR with final journey transport, cremation arrangements and essential ritual materials.",
        alt: "Elderly pandit and family praying at the river ghat with ritual thali for Moksha Sewa",
        primaryButton: { label: "Request Free Sewa", href: "/request-help" },
        secondaryButton: { label: "Call Helpline · 92201 47229", href: "tel:+919220147229" },
      },
      {
        heading: ["Dignity in Every", "Final Journey"],
        description:
          "Free last-rites assistance in Delhi NCR for eligible families facing financial hardship, people without family support, and authorised unclaimed cases.",
        alt: "Moksha Sewa team helping a helpless family with a dignified final journey",
        primaryButton: { label: "Request Free Sewa", href: "/request-help" },
        secondaryButton: { label: "Call Helpline", href: "tel:+919220147229" },
      },
      {
        heading: ["No One Leaves", "Without Final Dignity."],
        headingHighlight: "Without Final Dignity.",
        description: "Respectful last rites for authorised unclaimed cases.",
        descriptionHighlight: "Respectful last rites",
        alt: "Moksha Sewa volunteers providing dignified last rites support for an authorised unclaimed case",
        primaryButton: { label: "Know Our Mission", href: "/about" },
        secondaryButton: { label: "Support This Mission", href: "/donation" },
      },
      {
        heading: ["Be the Reason", "Dignity Reaches Someone."],
        headingHighlight: "Dignity Reaches Someone.",
        description: "Your support brings dignity through every farewell.",
        descriptionHighlight: "dignity",
        alt: "Moksha Sewa volunteers supporting an elderly couple with dignity and compassion",
        primaryButton: { label: "Support This Mission", href: "/donation" },
        secondaryButton: { label: "Become a Volunteer", href: "/volunteer/register" },
      },
      {
        heading: ["When a Family Cannot", "Afford a Final Farewell."],
        headingHighlight: "Afford a Final Farewell.",
        description: "Humanity stands beside families through every farewell.",
        descriptionHighlight: "families",
        alt: "Moksha Sewa volunteers standing beside a grieving family with dignity and compassion",
        familySupportLayout: true,
        primaryButton: { label: "Request Support", href: "/request-help" },
        secondaryButton: { label: "Support a Family", href: "/donation" },
      },
      {
        heading: ["Final Journey to Prayer", "We Stand Beside Them."],
        headingHighlight: "We Stand Beside Them.",
        description: "Transport and rituals support families with compassion.",
        descriptionHighlight: "with compassion.",
        alt: "Moksha Sewa transport, rituals and family support during a dignified final journey",
        journeyPrayerLayout: true,
        primaryButton: { label: "Explore Our Sewa", href: "/prayerhallservices" },
        secondaryButton: { label: "Support This Mission", href: "/donation" },
      },
      {
        heading: ["Be the Reason", "Dignity Reaches Someone."],
        headingHighlight: "Dignity Reaches Someone.",
        description: "Your time brings comfort, care and compassion.",
        descriptionHighlight: "care and compassion.",
        alt: "Moksha Sewa volunteers serving with compassion and dignity",
        volunteerImpactLayout: true,
        primaryButton: { label: "Become a Volunteer", href: "/volunteer/register" },
        secondaryButton: { label: "Support This Mission", href: "/donation" },
      },
    ],
    [],
  );

  // Active scheduled full banners (evaluated strictly in IST)
  const activeScheduledBanners = useMemo<ScheduledBannerItem[]>(() => {
    const list: ScheduledBannerItem[] = [];
    if (!scheduleReady) return list;

    // 1. From multi-schedule array
    const scheduledList = Array.isArray(websiteSection?.scheduledBanners) ? websiteSection.scheduledBanners : [];
    scheduledList.forEach((b) => {
      if (b.enabled !== false && isBannerScheduleActive(b) && b.image && b.image.trim()) {
        list.push(b);
      }
    });

    // 2. From legacy single scheduled banner
    if (
      isSectionBannerActive &&
      websiteSection?.scheduledBannerImage &&
      websiteSection.scheduledBannerImage.trim()
    ) {
      const alreadyInList = list.some((item) => item.image === websiteSection?.scheduledBannerImage);
      if (!alreadyInList) {
        list.unshift({
          id: "legacy-banner",
          enabled: true,
          title: websiteSection.scheduledBannerTitle || "Scheduled Banner",
          image: websiteSection.scheduledBannerImage,
          imageAlt: websiteSection.scheduledBannerImageAlt,
          subtitle: websiteSection.scheduledBannerSubtitle,
          buttonLabel: websiteSection.scheduledBannerButtonLabel,
          buttonHref: websiteSection.scheduledBannerButtonHref,
          secondaryButtonLabel: websiteSection.scheduledBannerSecondaryButtonLabel,
          secondaryButtonHref: websiteSection.scheduledBannerSecondaryButtonHref,
          showContent: websiteSection.scheduledBannerShowContent,
        });
      }
    }

    return list;
  }, [websiteSection, isSectionBannerActive, scheduleTick, scheduleReady]);

  // Slider index when multiple scheduled full banners are active simultaneously
  const [scheduledIndex, setScheduledIndex] = useState(0);

  useEffect(() => {
    if (activeScheduledBanners.length <= 1) return;
    const interval = setInterval(() => {
      setScheduledIndex((prev) => (prev + 1) % activeScheduledBanners.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [activeScheduledBanners.length]);

  useEffect(() => {
    if (scheduledIndex >= activeScheduledBanners.length) {
      setScheduledIndex(0);
    }
  }, [scheduledIndex, activeScheduledBanners.length]);

  // Default primary hero banner (displayed when no schedule is active, or when original is restored)
  const defaultPrimarySlide = useMemo<SlideContent>(() => {
    const rawTitle = websiteSection?.title?.trim();
    const isLegacyTitle = !rawTitle || rawTitle === "Dignity in Every Final Journey";
    const heading = isLegacyTitle ? fallbackSlides[0].heading : splitHeading(rawTitle);

    const rawSubtitle = websiteSection?.subtitle?.replace(/\s+/g, " ").trim();
    const isLegacySubtitle =
      !rawSubtitle ||
      rawSubtitle === "Supporting weaker families with compassionate last-rites assistance.";
    const description = isLegacySubtitle ? fallbackSlides[0].description : rawSubtitle;

    const rawPrimaryLabel = websiteSection?.buttonLabel?.trim();
    const isLegacyPrimaryLabel = !rawPrimaryLabel || rawPrimaryLabel === "Request Sewa Help";
    const primaryButton = isLegacyPrimaryLabel
      ? fallbackSlides[0].primaryButton
      : { label: rawPrimaryLabel, href: formatBannerHref(websiteSection?.buttonHref) || "/request-help" };

    const rawSecondaryLabel = websiteSection?.secondaryButtonLabel?.trim();
    const isLegacySecondaryLabel = !rawSecondaryLabel || rawSecondaryLabel === "Support This Mission";
    const secondaryButton = isLegacySecondaryLabel
      ? fallbackSlides[0].secondaryButton
      : { label: rawSecondaryLabel, href: formatBannerHref(websiteSection?.secondaryButtonHref) || "tel:+919220147229" };

    return {
      heading,
      headingHighlight: isLegacyTitle ? fallbackSlides[0].headingHighlight : undefined,
      description,
      alt: websiteSection?.imageAlt?.trim() || websiteSection?.description?.trim() || fallbackSlides[0].alt,
      primaryButton,
      secondaryButton,
    };
  }, [websiteSection, fallbackSlides]);

  const defaultPrimaryImage = useMemo(() => {
    const img = websiteSection?.image?.trim();
    if (!img || img.includes("dignity-in-every-final-journey-bg.png")) {
      return fallbackImages[0];
    }
    return imageOrFallback(img, fallbackImages[0]);
  }, [websiteSection?.image, fallbackImages]);

  // Active custom slides if admin configured any in websiteSection.slides
  const activeCustomSlides = useMemo(() => {
    const custom = (websiteSection?.slides ?? []).filter(isSlideActiveNow);
    if (!custom.length) return [];
    return custom.map((s, idx) => ({
      heading: splitHeading(s.title),
      headingHighlight: s.headingHighlight?.trim() || undefined,
      description: s.description || "",
      descriptionHighlight: s.descriptionHighlight?.trim() || undefined,
      alt: s.alt || s.title || "Hero Slide",
      familySupportLayout: s.variant === "family-support",
      journeyPrayerLayout: s.variant === "journey-prayer",
      volunteerImpactLayout: s.variant === "volunteer-impact",
      primaryButton: s.buttonLabel?.trim()
        ? { label: s.buttonLabel.trim(), href: formatBannerHref(s.buttonHref) || "/request-help" }
        : undefined,
      secondaryButton: s.secondaryButtonLabel?.trim()
        ? { label: s.secondaryButtonLabel.trim(), href: formatBannerHref(s.secondaryButtonHref) || "/donation" }
        : undefined,
      image: imageOrFallback(s.image, fallbackImages[(idx + 1) % fallbackImages.length]),
      isScheduled: Boolean(s.scheduledEnabled),
      imageOnly: s.showContent === false,
    }));
  }, [websiteSection?.slides, isSlideActiveNow, fallbackImages]);

  // Live scheduled slides (festival / event slides) lead the carousel, ahead of the default hero
  // banner; normal custom slides follow it. Each group keeps its saved order.
  const scheduledCustomSlides = useMemo(() => activeCustomSlides.filter((s) => s.isScheduled), [activeCustomSlides]);
  const normalCustomSlides = useMemo(() => activeCustomSlides.filter((s) => !s.isScheduled), [activeCustomSlides]);

  // Original carousel slides: when normal custom slides exist in CMS, they define the full normal carousel;
  // otherwise built-in fallback slides run after any active scheduled slides.
  const slideContent = useMemo<SlideContent[]>(() => {
    if (normalCustomSlides.length > 0) {
      return [...scheduledCustomSlides, ...normalCustomSlides];
    }
    if (scheduledCustomSlides.length > 0) {
      return [...scheduledCustomSlides, defaultPrimarySlide, ...fallbackSlides.slice(1)];
    }
    return [defaultPrimarySlide, ...fallbackSlides.slice(1)];
  }, [defaultPrimarySlide, scheduledCustomSlides, normalCustomSlides, fallbackSlides]);

  const images = useMemo<string[]>(() => {
    if (normalCustomSlides.length > 0) {
      return [...scheduledCustomSlides.map((s) => s.image), ...normalCustomSlides.map((s) => s.image)];
    }
    if (scheduledCustomSlides.length > 0) {
      return [...scheduledCustomSlides.map((s) => s.image), defaultPrimaryImage, ...fallbackImages.slice(1)];
    }
    return [defaultPrimaryImage, ...fallbackImages.slice(1)];
  }, [defaultPrimaryImage, scheduledCustomSlides, normalCustomSlides, fallbackImages]);

  const statFallbacks: StatItem[] = [
    { value: "Delhi NCR", label: "", icon: MapPin },
    { value: "Free for eligible cases", label: "", icon: Layers },
    { value: "24×7 Helpline", label: "", icon: Phone },
  ];
  const legacyHeroStatValues = new Set(["24/7", "Delhi NCR", "Verified", "Subject"]);
  const hasCustomStatItems = Boolean(
    websiteSection?.items?.length &&
      websiteSection.items.some((item) => item?.value && !legacyHeroStatValues.has(item.value.trim())),
  );
  const sourceStatItems = hasCustomStatItems ? websiteSection?.items : undefined;
  const stats: StatItem[] = statFallbacks.map((fallback, index) => {
    const item: LandingSectionItem = itemOrFallback(sourceStatItems, index, {
      value: fallback.value,
      label: fallback.label,
    });
    
    let resolvedIcon = fallback.icon;
    if (item.icon) {
      switch (item.icon) {
        case "users": resolvedIcon = FaUsers; break;
        case "building": resolvedIcon = FaLandmark; break;
        case "smile": resolvedIcon = FaSmile; break;
        case "shield": resolvedIcon = FaShieldAlt; break;
        case "phone": resolvedIcon = Phone; break;
        case "mail": resolvedIcon = FaEnvelope; break;
        case "map-pin": resolvedIcon = MapPin; break;
        case "layers": resolvedIcon = Layers; break;
        case "heart": resolvedIcon = FaHeart; break;
        case "star": resolvedIcon = FaStar; break;
        case "check-circle": resolvedIcon = FaCheckCircle; break;
        case "info": resolvedIcon = FaInfoCircle; break;
        case "activity": resolvedIcon = FiActivity; break;
      }
    }
    
    return {
      ...fallback,
      value: textOrFallback(item.value, fallback.value, 40),
      label: textOrFallback(item.label, fallback.label, 60),
      icon: resolvedIcon,
    };
  });
  const heroLogo = imageOrFallback(websiteSection?.logoImage, "https://res.cloudinary.com/dr8mld4i0/image/upload/v1788164952/moksha-sewa/hero-images/image6.png");

  const [currentIndex, setCurrentIndex] = useState(0);

  // When a scheduled slide goes live (or the live set changes), jump straight to it at the front.
  const liveScheduledKey = scheduledCustomSlides.map((s) => `${s.heading.join(" ")}|${s.image}`).join("||");
  useEffect(() => {
    if (liveScheduledKey) setCurrentIndex(0);
  }, [liveScheduledKey]);

  // Safely clamp currentIndex if slides count changed
  useEffect(() => {
    if (currentIndex >= images.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, images.length]);

  const activeSlide = slideContent[currentIndex] ?? slideContent[0];
  const activeImage = images[currentIndex] ?? images[0];

  const isFamilySupportSlide = activeSlide.familySupportLayout === true;
  const isJourneyPrayerSlide = activeSlide.journeyPrayerLayout === true;
  const isVolunteerImpactSlide = activeSlide.volunteerImpactLayout === true;
  const isImageOnlySlide = activeSlide.imageOnly === true;

  // Each image sits in its own fixed-position frame. The frame never animates left/right, so the picture is
  // never resized mid-fade (that resize was the "jerk"); the old frame just stays put while the new one fades in.
  const frameClassFor = (s: SlideContent | undefined, idx: number) =>
    s?.imageOnly
      ? "left-0 right-0"
      : s?.familySupportLayout
        ? "left-0 right-0 md:left-[42%]"
        : s?.journeyPrayerLayout
          ? "left-0 right-0 md:left-[40%]"
          : s?.volunteerImpactLayout
            ? "left-0 right-0 md:left-[36%]"
            : `left-0 ${idx === 0 ? "right-0" : "right-0 md:right-[-80px] 2xl:right-0"}`;
  const activeFrameClass = frameClassFor(activeSlide, currentIndex);
  const imgFitClassFor = (s: SlideContent | undefined) =>
    s?.imageOnly
      ? "object-contain object-center"
      : s?.familySupportLayout || s?.journeyPrayerLayout || s?.volunteerImpactLayout
        ? "object-cover object-right"
        : "object-cover object-[68%_center] sm:object-[72%_center] md:object-[76%_center]";
  const activeFitClass = imgFitClassFor(activeSlide);

  // Smooth slide change: keep the previous image (and its frame) underneath while the new one fades in.
  type ImgTrack = { cur: string; curFrame: string; curFit: string; out: string | null; outFrame: string; outFit: string };
  const [imgTrack, setImgTrack] = useState<ImgTrack>({ cur: activeImage, curFrame: activeFrameClass, curFit: activeFitClass, out: null, outFrame: "", outFit: "" });
  if (imgTrack.cur !== activeImage) {
    setImgTrack({
      cur: activeImage,
      curFrame: activeFrameClass,
      curFit: activeFitClass,
      out: imgTrack.cur,
      outFrame: imgTrack.curFrame,
      outFit: imgTrack.curFit,
    });
  }
  const outgoingImage = imgTrack.out;

  // Staggered preload & decode of remaining hero slides after page load: starts with the next slide
  // and queues the rest sequentially so the main thread and bandwidth never stall or get stuck.
  const preloadedUrlsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (typeof window === "undefined" || images.length < 2) return;
    let cancelled = false;
    let stepTimer: number | undefined;
    const queue = images
      .map((src, idx) => ({ src, idx }))
      .filter(({ src, idx }) => Boolean(src) && idx !== 0 && !preloadedUrlsRef.current.has(src));
    if (!queue.length) return;

    const loadNext = (pos: number) => {
      if (cancelled || pos >= queue.length) return;
      const { src, idx } = queue[pos];
      preloadedUrlsRef.current.add(src);
      const slide = slideContent[idx] ?? slideContent[0];
      const sizes =
        slide?.familySupportLayout || slide?.journeyPrayerLayout || slide?.volunteerImpactLayout
          ? "(min-width: 768px) 64vw, 100vw"
          : "100vw";
      const { props } = getImageProps({ src, alt: "", fill: true, sizes, quality: 75 });
      const pre = new window.Image();
      if (props.sizes) pre.sizes = props.sizes;
      if (props.srcSet) pre.srcset = props.srcSet;
      pre.decoding = "async";
      const advance = () => {
        if (!cancelled) stepTimer = window.setTimeout(() => loadNext(pos + 1), 150);
      };
      pre.onload = () => {
        if (typeof pre.decode === "function") {
          pre.decode().catch(() => {}).finally(advance);
        } else {
          advance();
        }
      };
      pre.onerror = advance;
      pre.src = props.src;
    };

    const start = () => loadNext(0);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.clearTimeout(stepTimer);
      window.removeEventListener("load", start);
    };
  }, [images, slideContent]);
  useEffect(() => {
    if (!outgoingImage) return;
    const t = window.setTimeout(() => setImgTrack((p) => (p.cur === activeImage ? { ...p, out: null } : p)), 1600);
    return () => window.clearTimeout(t);
  }, [outgoingImage, activeImage]);
  // the photo fills the full width only on mobile (and image-only slides); on laptop it sits in the right part
  const heroImageSizes = isFamilySupportSlide || isJourneyPrayerSlide || isVolunteerImpactSlide ? "(min-width: 768px) 64vw, 100vw" : "100vw";

  const nextSlide = useCallback(() => {
    setCurrentIndex((previous) => (previous + 1) % images.length);
  }, [images.length]);

  const previousSlide = useCallback(() => {
    setCurrentIndex(
      (previous) => (previous - 1 + images.length) % images.length,
    );
  }, [images.length]);

  // Rotate only after the page has loaded, so later slide images don't replace the first one as the LCP element on slow loads.
  useEffect(() => {
    if (images.length <= 1) return;
    let interval: number | undefined;
    let fallback: number | undefined;
    const begin = () => {
      cleanupGate();
      if (interval === undefined) interval = window.setInterval(nextSlide, 5500);
    };
    const gateEvents = ["touchstart", "scroll", "pointerdown", "keydown"];
    const cleanupGate = () => {
      window.clearTimeout(fallback);
      gateEvents.forEach((ev) => window.removeEventListener(ev, begin));
    };
    const onLoad = () => {
      if (window.matchMedia("(max-width: 767px)").matches) {
        gateEvents.forEach((ev) => window.addEventListener(ev, begin, { once: true, passive: true }));
        fallback = window.setTimeout(begin, 6000);
      } else {
        begin();
      }
    };
    if (document.readyState === "complete") {
      onLoad();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    return () => {
      window.removeEventListener("load", onLoad);
      cleanupGate();
      window.clearInterval(interval);
    };
    // liveScheduledKey: a scheduled slide that just went live gets a full turn at the front.
  }, [nextSlide, liveScheduledKey]);

  // Pure Full Scheduled Banner Mode:
  // When a scheduled banner is active -> ONLY that image shows in the hero.
  // All other content (headings, buttons, logos, floating cards, Devanagari watermark) is removed!
  // When schedule is off / expired / restored -> standard original hero is displayed.
  if (activeScheduledBanners.length > 0) {
    const currentBanner = activeScheduledBanners[scheduledIndex] || activeScheduledBanners[0];
    const bannerImage = currentBanner.image;
    const bannerLink = formatBannerHref(currentBanner.buttonHref);
    // "Show left-side text & buttons" (admin). Default OFF = image only, exactly as before.
    const showBannerText = currentBanner.showContent === true;
    const bannerTitle = currentBanner.title || "Moksha Sewa";

    const bannerElement = (
      <div
        className={
          showBannerText
            ? "relative w-full h-full min-h-[715px] sm:min-h-[685px] md:aspect-[16/10] md:min-h-[615px] lg:aspect-[20/8.7] lg:min-h-[595px] 2xl:aspect-auto 2xl:min-h-[640px] 2xl:max-h-[700px] overflow-hidden bg-[#fbf5ea]"
            : "relative w-full overflow-hidden bg-[#fbf5ea]"
        }
      >
        {/* Image-only banner: shown full width at its own shape, so nothing is cut and there are no
            empty bands on any screen; the hero takes the banner's height while it is live. */}
        {showBannerText ? (
          <Image
            key={bannerImage}
            src={bannerImage}
            alt={currentBanner.imageAlt || currentBanner.title || "Scheduled Hero Banner"}
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center transition-opacity duration-700 ease-in-out"
          />
        ) : (
          <Image
            key={bannerImage}
            src={bannerImage}
            alt={currentBanner.imageAlt || currentBanner.title || "Scheduled Hero Banner"}
            width={1983}
            height={793}
            priority
            quality={95}
            sizes="100vw"
            className="block h-auto w-full transition-opacity duration-700 ease-in-out"
          />
        )}

        {showBannerText ? (
          <>
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{ background: "linear-gradient(90deg, rgba(251,245,234,0.96) 0%, rgba(251,245,234,0.86) 30%, rgba(251,245,234,0.35) 52%, rgba(251,245,234,0) 64%)" }}
            />
            <div className="absolute inset-0 z-20 mx-auto flex max-w-[1336px] items-center px-4 sm:px-5 lg:px-4 2xl:px-4">
              <div className="max-w-[580px]">
                <h1 className="text-[33px] leading-[1.02] text-[#2C1810] sm:text-[40px] lg:text-[50px]" style={{ fontWeight: 500 }}>
                  {bannerTitle}
                </h1>
                {(currentBanner.subtitle || currentBanner.description) && (
                  <p className="mt-4 max-w-[520px] text-[16px] leading-relaxed text-[#5B4635] lg:text-[18px]">
                    {currentBanner.subtitle || currentBanner.description}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  {currentBanner.buttonLabel && (
                    <a
                      href={formatBannerHref(currentBanner.buttonHref) ?? "/request-help"}
                      className="inline-flex items-center rounded-full bg-[#D95A06] px-6 py-3 text-[15px] font-semibold text-white shadow-md transition hover:bg-[#b94c05]"
                    >
                      {currentBanner.buttonLabel}
                    </a>
                  )}
                  {currentBanner.secondaryButtonLabel && (
                    <a
                      href={formatBannerHref(currentBanner.secondaryButtonHref) ?? "/donation"}
                      className="inline-flex items-center rounded-full border border-[#D95A06] bg-white/80 px-6 py-3 text-[15px] font-semibold text-[#D95A06] transition hover:bg-white"
                    >
                      {currentBanner.secondaryButtonLabel}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <h1 className="sr-only">{bannerTitle}</h1>
        )}

        {activeScheduledBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setScheduledIndex((prev) => (prev - 1 + activeScheduledBanners.length) % activeScheduledBanners.length);
              }}
              aria-label="Previous banner"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 rounded-full border border-white/60 bg-black/40 p-2.5 text-white transition hover:bg-black/70 backdrop-blur-xs"
            >
              <FaChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setScheduledIndex((prev) => (prev + 1) % activeScheduledBanners.length);
              }}
              aria-label="Next banner"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 rounded-full border border-white/60 bg-black/40 p-2.5 text-white transition hover:bg-black/70 backdrop-blur-xs"
            >
              <FaChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
              {activeScheduledBanners.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setScheduledIndex(idx);
                  }}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === scheduledIndex ? "w-8 bg-[#D95A06]" : "w-2.5 bg-white/70 hover:bg-white"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );

    return (
      <>
        <section
          className={
            showBannerText
              ? "hero-section-1366 group relative w-full min-h-[715px] overflow-hidden bg-[#fbf5ea] sm:min-h-[685px] md:aspect-[16/10] md:min-h-[615px] lg:aspect-[20/8.7] lg:min-h-[595px] 2xl:aspect-auto 2xl:min-h-[640px] 2xl:max-h-[700px]"
              : "hero-section-1366 group relative w-full overflow-hidden bg-[#fbf5ea]"
          }
        >
          {bannerLink && !showBannerText ? (
            <a href={bannerLink} className="block w-full h-full cursor-pointer">
              {bannerElement}
            </a>
          ) : (
            bannerElement
          )}
        </section>

        {/* Mission Stats Band Below Hero */}
        <MissionStatsBand stats={stats} />
      </>
    );
  }

  return (
    <>
      <section
        className="hero-section-1366 group relative w-full min-h-[715px] overflow-hidden bg-[#fbf5ea] sm:min-h-[685px] md:aspect-[16/10] md:min-h-[615px] lg:aspect-[20/8.7] lg:min-h-[595px] 2xl:aspect-auto 2xl:min-h-[640px] 2xl:max-h-[700px]"
      >
        {/* HD image slider: image is kept on the right, so it is not stretched across the full page. */}
        <div className="absolute inset-0 overflow-hidden">
          {outgoingImage && (
            <div key={`${outgoingImage}-out`} className={`absolute inset-y-0 overflow-hidden ${imgTrack.outFrame}`}>
              <Image
                src={outgoingImage}
                alt=""
                aria-hidden
                fill
                loading="eager"
                quality={75}
                sizes={heroImageSizes}
                className={imgTrack.outFit}
              />
            </div>
          )}
          <div
            key={activeImage}
            className={`absolute inset-y-0 overflow-hidden transform-gpu ${activeFrameClass} ${outgoingImage ? "hero-img-fade" : ""}`}
          >
            {isImageOnlySlide && (
              <Image
                src={activeImage}
                alt=""
                aria-hidden
                fill
                quality={40}
                sizes="100vw"
                className="scale-110 object-cover object-center opacity-70 blur-2xl"
              />
            )}
            <Image
              src={activeImage}
              alt={activeSlide.alt}
              fill
              decoding="async"
              // the hero is always above the fold: the first slide is preloaded, later ones load straight away (never lazy)
              {...(currentIndex === 0 ? { priority: true, fetchPriority: "high" as const } : { loading: "eager" as const })}
              quality={75}
              sizes={heroImageSizes}
              className={activeFitClass}
            />
          </div>
        </div>

        {/* Smooth content-to-image blend */}
        {!isImageOnlySlide && <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background: isFamilySupportSlide
              ? "linear-gradient(90deg, #fbf5ea 0%, #fbf5ea 34%, rgba(251,245,234,0.98) 40%, rgba(251,245,234,0.86) 46%, rgba(251,245,234,0.40) 53%, rgba(251,245,234,0.08) 59%, rgba(251,245,234,0) 64%)"
              : isJourneyPrayerSlide
                ? "linear-gradient(90deg, #fbf5ea 0%, #fbf5ea 33%, rgba(251,245,234,0.98) 39%, rgba(251,245,234,0.84) 45%, rgba(251,245,234,0.38) 52%, rgba(251,245,234,0.08) 58%, rgba(251,245,234,0) 63%)"
                : isVolunteerImpactSlide
                  ? "linear-gradient(90deg, #fbf5ea 0%, #fbf5ea 30%, rgba(251,245,234,0.98) 35%, rgba(251,245,234,0.86) 41%, rgba(251,245,234,0.42) 48%, rgba(251,245,234,0.10) 54%, rgba(251,245,234,0) 59%)"
                  : "linear-gradient(90deg, #fbf5ea 0%, #fbf5ea 24%, rgba(251,245,234,0.96) 31%, rgba(251,245,234,0.78) 38%, rgba(251,245,234,0.42) 45%, rgba(251,245,234,0.12) 51%, rgba(251,245,234,0) 57%)",
          }}
        />}

        {/* Mobile content readability */}
        {!isImageOnlySlide && <div
          className={`pointer-events-none absolute inset-0 md:hidden ${isFamilySupportSlide || isJourneyPrayerSlide || isVolunteerImpactSlide
            ? "bg-gradient-to-b from-[#fbf5ea]/95 via-[#fbf5ea]/88 to-[#fbf5ea]/54"
            : "bg-gradient-to-b from-[#fbf5ea]/92 via-[#fbf5ea]/68 to-[#fbf5ea]/16"
            }`}
        />}

        {/* Devanagari watermark — same signature as the rest of the site */}
        {!isImageOnlySlide && !isFamilySupportSlide && !isJourneyPrayerSlide && !isVolunteerImpactSlide && (
          <>
            <div className="pointer-events-none absolute left-16 top-1/2 z-10 hidden -translate-y-[55%] select-none font-sans text-[240px] leading-none text-[#8B6A3E]/[0.06] lg:block xl:left-24">
              मोक्ष
            </div>

            {/* soft ornamental rings behind the content */}
            <div className="pointer-events-none absolute -left-24 top-1/2 z-10 hidden h-[380px] w-[380px] -translate-y-1/2 rounded-full border border-[#C9A574]/20 lg:block" />
            <div className="pointer-events-none absolute -left-10 top-1/2 z-10 hidden h-[270px] w-[270px] -translate-y-1/2 rounded-full border border-[#C9A574]/12 lg:block" />
          </>
        )}

        {/* Slider controls */}
        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous hero image"
          className="absolute bottom-5 right-14 z-40 hidden rounded-full border border-[#C9A574]/60 bg-[#2C1810]/25 p-2 text-white opacity-0 backdrop-blur-sm transition hover:bg-[#2C1810]/45 group-hover:opacity-100 lg:flex"
        >
          <FaChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next hero image"
          className="absolute bottom-5 right-3 z-40 hidden rounded-full border border-[#C9A574]/60 bg-[#2C1810]/25 p-2 text-white opacity-0 backdrop-blur-sm transition hover:bg-[#2C1810]/45 group-hover:opacity-100 lg:flex"
        >
          <FaChevronRight className="h-5 w-5" />
        </button>

        {/* Image-only slide: keep its title for screen readers / SEO without showing any text */}
        {isImageOnlySlide && <h1 className="sr-only">{activeSlide.heading.join(" ")}</h1>}

        {/* Main content */}
        {!isImageOnlySlide && (
        <div className="hero-container-1366 relative z-20 mx-auto h-full max-w-[1336px] px-4 sm:px-5 lg:px-4 2xl:px-4">
          <div className="hero-content-row-1366 flex h-full items-start pt-[52px] sm:pt-[66px]">
            <div className="hero-content-col-1366 w-full max-w-[720px] md:w-[68%] md:pl-2 lg:w-[56%] lg:pl-[28px] xl:w-[54%]">

              <div className="mb-2 flex w-full max-w-[400px] flex-col items-start text-left sm:w-fit sm:min-w-[360px]">
                <div className="w-[230px] self-center sm:w-[265px] lg:w-[305px]">
                  <Image
                    src={heroLogo}
                    alt="Namo Gange"
                    width={420}
                    height={150}
                    priority
                    sizes="305px"
                    className="h-auto w-full object-contain"
                  />
                </div>

                <div className="mt-1 flex w-full items-center justify-start gap-3">

                  <div className="mt-1.5 shrink-0 text-left">
                    <span className="block text-[22px] leading-none tracking-[0.01em] text-[#2C1810] sm:text-[24px] lg:text-[26px]">
                      {textOrFallback(websiteSection?.eyebrow, "Moksha Sewa", 40)}
                    </span>
                    <span className="mt-1 block text-[11px] font-semibold uppercase leading-tight tracking-[0.22em] text-[#73532F] sm:text-[12px]">
                      {textOrFallback(websiteSection?.initiativeLabel, "An Initiative of Namo Gange Trust", 80)}
                    </span>
                  </div>

                </div>
              </div>

              <h1
                className="hero-heading-1366 text-[33px] leading-[0.98] sm:text-[40px] md:text-[44px] lg:min-h-[88px] lg:text-[44px] xl:min-h-[88px] xl:text-[44px]"
                style={{
                  fontWeight: 500,
                }}
              >
                {(activeSlide?.heading || ["Dignity in Every", "Final Journey"]).map((line, index, arr) => {
                  const isLastLine = index === arr.length - 1;
                  const highlightedHeading =
                    isLastLine &&
                    activeSlide.headingHighlight &&
                    line.includes(activeSlide.headingHighlight);

                  return (
                    <span
                      key={`hero-heading-${currentIndex}-${index}`}
                      className={`block ${isLastLine ? "mt-1" : ""} text-[#2C1810] md:whitespace-nowrap`}
                    >
                      {highlightedHeading ? (
                        <>
                          {line.replace(activeSlide.headingHighlight!, "")}
                          <span className="text-[#C85117]">
                            {activeSlide.headingHighlight}
                          </span>
                        </>
                      ) : (
                        <span className={isLastLine && arr.length > 1 ? "text-[#C85117]" : ""}>
                          {line}
                        </span>
                      )}
                    </span>
                  );
                })}
              </h1>

              {/* reference-style flourish */}
              <div className="mt-2 flex max-w-[500px] items-center gap-3">
                <span className="h-px flex-1 bg-[#C85117]/65" />
                <PiFlowerLotus className="h-6 w-6 shrink-0 text-[#C85117]" />
                <span className="h-px flex-1 bg-[#C85117]/65" />
              </div>

              <p className="hero-desc-1366 mt-2 max-w-[650px] text-[18px] font-medium leading-[1.35] text-[#2C1810] sm:text-[19px] md:min-h-[27px] lg:text-[20px]">
                {activeSlide.descriptionHighlight &&
                  activeSlide.description.includes(activeSlide.descriptionHighlight) ? (
                  <>
                    {activeSlide.description.split(activeSlide.descriptionHighlight)[0]}
                    <span className="font-semibold text-[#C85117]">
                      {activeSlide.descriptionHighlight}
                    </span>
                    {activeSlide.description.split(activeSlide.descriptionHighlight).slice(1).join(activeSlide.descriptionHighlight)}
                  </>
                ) : (
                  activeSlide.description
                )}
              </p>

              <div className="mt-3 flex min-h-[54px] flex-col gap-3 sm:flex-row sm:items-center">
                {activeSlide.primaryButton?.label && (
                  <a
                    href={activeSlide.primaryButton.href ?? "/request-help"}
                    target={(activeSlide.primaryButton.href ?? "/request-help").startsWith("tel:") ? undefined : "_blank"}
                    rel={(activeSlide.primaryButton.href ?? "/request-help").startsWith("tel:") ? undefined : "noopener noreferrer"}
                    className="group/cta inline-flex h-[54px] w-full items-center justify-center rounded-[9px] border border-[#F4C46A] bg-gradient-to-r from-[#B76B16] via-[#E5A93E] to-[#B76B16] px-5 text-[16px] font-semibold text-white shadow-[0_0_18px_rgba(229,169,62,0.45)] transition hover:-translate-y-0.5 hover:shadow-[0_0_26px_rgba(229,169,62,0.72)] sm:w-[190px]"
                  >
                    <span className="whitespace-nowrap">
                      {activeSlide.primaryButton.label}
                    </span>
                  </a>
                )}

                {activeSlide.secondaryButton?.label && (
                  <a
                    href={activeSlide.secondaryButton.href ?? "tel:+919220147229"}
                    target={(activeSlide.secondaryButton.href ?? "tel:+919220147229").startsWith("tel:") ? undefined : "_blank"}
                    rel={(activeSlide.secondaryButton.href ?? "tel:+919220147229").startsWith("tel:") ? undefined : "noopener noreferrer"}
                    className="group/cta inline-flex h-[54px] w-full items-center justify-center whitespace-nowrap rounded-[9px] border border-[#F4C46A] bg-gradient-to-r from-[#B76B16] via-[#E5A93E] to-[#B76B16] px-5 text-[16px] font-semibold text-white shadow-[0_0_18px_rgba(229,169,62,0.45)] backdrop-blur-[2px] transition hover:-translate-y-0.5 hover:shadow-[0_0_26px_rgba(229,169,62,0.72)] sm:w-auto sm:min-w-[190px]"
                  >
                    <span className="whitespace-nowrap">
                      {activeSlide.secondaryButton.label}
                    </span>
                  </a>
                )}
              </div>

              {activeSlide.showMissionExtras && (
                <div className="hero-highlights-1366 mt-1 hidden max-w-[690px] items-center gap-0 lg:flex">
                  <div className="flex min-w-[215px] items-center gap-2.5 border-r border-[#D8B58B] pr-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F7E4C6] text-[#D95A06]">
                      <FaHandHoldingHeart className="h-5 w-5" />
                    </span>
                    <span className="text-[16px] font-semibold leading-[1.18] tracking-[0.01em] text-[#2C1810]">
                      Your Compassion
                      <br />
                      Brings Dignity
                    </span>
                  </div>

                  <div className="flex min-w-[215px] items-center gap-2.5 border-r border-[#D8B58B] px-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F7E4C6] text-[#D95A06]">
                      <FaUsers className="h-5 w-5" />
                    </span>
                    <span className="text-[16px] font-semibold leading-[1.18] tracking-[0.01em] text-[#2C1810]">
                      Your Time
                      <br />
                      Creates Impact
                    </span>
                  </div>

                  <div className="flex min-w-[215px] items-center gap-2.5 pl-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F7E4C6] text-[#D95A06]">
                      <FaHandHoldingHeart className="h-5 w-5" />
                    </span>
                    <span className="text-[16px] font-semibold leading-[1.18] tracking-[0.01em] text-[#2C1810]">
                      Your Support
                      <br />
                      Gives Respect
                    </span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
        )}

        {activeSlide.showMissionExtras && !isImageOnlySlide && !isFamilySupportSlide && !isJourneyPrayerSlide && !isVolunteerImpactSlide && (
          <div className="hero-right-card-1366 absolute bottom-5 right-5 z-30 hidden w-[640px] border border-[#E2AE73] bg-[#FFF8EE]/95 px-5 py-4 shadow-[0_10px_30px_rgba(95,61,30,0.12)] backdrop-blur-sm xl:block 2xl:right-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))]">
            <div className="grid grid-cols-3 divide-x divide-[#D8B58B]">
              <div className="flex items-center gap-3 px-3">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#E2AE73] text-[#D95A06]">
                  <FaPrayingHands className="h-7 w-7" />
                </span>
                <span className="text-[16px] font-semibold leading-[1.25] text-[#2C1810]">
                  Volunteer
                  <br />
                  For Sewa
                </span>
              </div>

              <div className="flex items-center gap-3 px-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#E2AE73] text-[#D95A06]">
                  <FaHandHoldingHeart className="h-7 w-7" />
                </span>
                <span className="text-[16px] font-semibold leading-[1.25] text-[#2C1810]">
                  Donate
                  <br />
                  With Heart
                </span>
              </div>

              <div className="flex items-center gap-3 px-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#E2AE73] text-[#D95A06]">
                  <FaUsers className="h-7 w-7" />
                </span>
                <span className="text-[16px] font-semibold leading-[1.25] text-[#2C1810]">
                  Share
                  <br />
                  The Mission
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-[#E7CDAE] pt-3">
              <PiFlowerLotus className="h-5 w-5 shrink-0 text-[#D95A06]" />
              <p className="text-[16px] font-medium text-[#5B4635]">
                Together, we ensure{" "}
                <span className="font-semibold text-[#D95A06]">
                  no one is left without dignity
                </span>{" "}
                in their final journey.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Mission Stats Band Below Hero */}
      <MissionStatsBand stats={stats} />
    </>
  );
}
