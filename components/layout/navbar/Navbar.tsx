"use client";
import { fetchSettingsJson } from "@/lib/clientSettings";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { HiMenu, HiX, HiChevronDown } from "react-icons/hi";
import { usePathname, useRouter } from "next/navigation";
import {
  FaHandHoldingHeart,
  FaStar,
  FaPrayingHands,
  FaLeaf,
  FaUserCircle,
  FaBookOpen,
  FaHistory,
  FaHeart,
  FaAmbulance,
  FaDonate,
  FaHandsHelping,
  FaBriefcase,
  FaFileAlt,
} from "@/lib/icons/fa";
import { useGlobalAudio } from "@/contexts/GlobalAudioContext";
import { useHeaderMenu, type HeaderMenuItem } from "@/components/website/WebsiteContentContext";

type NavItem = {
  name: string;
  path: string;
  icon: ReactNode;
  type: "page" | "dropdown";
  disabled?: boolean;
  newTab?: boolean;
  dropdown?: NavItem[];
};

const isServicesMenu = (item: NavItem) =>
  item.path === "#services" || item.path === "/services" ||
  item.dropdown?.some((child) => child.path === "/prayerhallservices");

/** Top-level links drawn as buttons: chosen by where they go, so renaming them in the admin keeps the look. */
const buttonVariant = (item: Pick<NavItem, "path" | "dropdown">): "donate" | "request" | null =>
  item.dropdown?.length ? null : item.path === "/donation" ? "donate" : item.path === "/request-help" ? "request" : null;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { isMusicOn, toggleMusic } = useGlobalAudio();
  const headerMenu = useHeaderMenu();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hideTopBar, setHideTopBar] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [disabledPaths, setDisabledPaths] = useState<string[]>([]);
  const isPathActive = (path: string) => {
    if (path.startsWith("#")) return false;
    return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  };
  const isItemActive = (item: Pick<NavItem, "path" | "dropdown">) =>
    isPathActive(item.path) || Boolean(item.dropdown?.some((child) => isPathActive(child.path)));

  useEffect(() => {
    let lastScroll = 0;
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setScrolled(currentScroll > 20);
      if (currentScroll > 80 && currentScroll > lastScroll) {
        setHideTopBar(true);
      } else {
        setHideTopBar(false);
      }
      lastScroll = currentScroll;
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchDisabledPages = async () => {
      try {
        const body = await fetchSettingsJson();
        if (cancelled || !body?.data) return;
        
        const settings = body.data;
        const disabled: string[] = [];
        
        const pageKeyMap: Record<string, string> = {
          landingPage: "/",
          aboutPage: "/about",
          servicesPage: "/services",
          ambulancePage: "/ambulanceservices",
          panditPage: "/panditservices",
          funeralPage: "/furalservices",
          funeralDecorationPage: "/furaldecoration",
          prayerHallPage: "/prayerhallservices",
          specialServicePage: "/specialservices",
          callingRelativesPage: "/callingrelativesservices",
          harsevanPage: "/harsevanservices",
          unclaimedBodyPage: "/unclaimed-body-sewa",
          volunteerPage: "/volunteer/register",
          partnershipPage: "/partnership",
          csrPage: "/csr",
          requestHelpPage: "/request-help",
          donationPage: "/donation",
          contactPage: "/contact",
          trackPage: "/track",
          privacyPage: "/privacy-policy",
          termsPage: "/terms",
          refundPage: "/refund-policy",
          conductPage: "/code-of-conduct",
          careersPage: "/careers",
        };

        for (const [key, path] of Object.entries(pageKeyMap)) {
           const config = settings[key];
           if (config) {
             let isEnabled = true;
             if (config.enabled !== undefined) {
               isEnabled = config.enabled;
             } else if (config.sections && config.sections.length > 0) {
               isEnabled = config.sections.some((s: any) => s.enabled !== false);
             }
             if (!isEnabled) disabled.push(path);
           }
        }
        setDisabledPaths(disabled);
      } catch (e) {}
    };
    fetchDisabledPages();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const bar = document.getElementById("topbar");
    if (!bar) return;

    if (hideTopBar) {
      bar.style.transform = "translateY(-100%)";
    } else {
      bar.style.transform = "translateY(0)";
    }
  }, [hideTopBar]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        openDropdown &&
        !(event.target as Element).closest(".dropdown-container")
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openDropdown]);

  const handleNavigation = (path: string) => {
    setOpenDropdown(null);
    setOpen(false);

    if (path.startsWith("#")) {
      const element = document.getElementById(path.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (path.startsWith("http://") || path.startsWith("https://")) {
      window.open(path, "_blank", "noopener,noreferrer");
    } else {
      router.push(path);
    }
  };

  // Built-in links, used when admin → Navigation Menus has no active Header menu (or the API is down).
  const defaultNavItems: NavItem[] = [
    {
      name: "Home",
      path: "/",
      icon: <FaHandHoldingHeart />,
      type: "page",
    },
    {
      name: "About Us",
      path: "/about",
      icon: <FaPrayingHands />,
      type: "page",
    },
    {
      name: "Sewa & Support",
      path: "#services",
      icon: <FaStar />,
      type: "dropdown",
      dropdown: [
        { name: "Ground Support", path: "/prayerhallservices", icon: <FaPrayingHands />, type: "page" },
        { name: "Support for Needy Families", path: "/specialservices", icon: <FaHeart />, type: "page" },
        { name: "Ambulance & Body Transport", path: "/ambulanceservices", icon: <FaAmbulance />, type: "page" },
        { name: "Ritual Material Support", path: "/furalservices", icon: <FaHandHoldingHeart />, type: "page" },
        { name: "Priest & Ritual Guidance", path: "/panditservices", icon: <FaPrayingHands />, type: "page" },
        { name: "Unclaimed Body Sewa", path: "/unclaimed-body-sewa", icon: <FaHandHoldingHeart />, type: "page" },
      ],
    },
    {
      name: "Our Work",
      path: "/mortal-records",
      icon: <FaBookOpen />,
      type: "dropdown",
      dropdown: [
        { name: "Photo Gallery", path: "/mokshagallery", icon: <FaLeaf />, type: "page" },
        { name: "Videos", path: "/mokshavediogallery", icon: <FaHistory />, type: "page" },
      ],
    },
    {
      name: "Join Us",
      path: "/volunteer/register",
      icon: <FaHeart />,
      type: "dropdown",
      dropdown: [
        { name: "Become a Volunteer", path: "/volunteer/register", icon: <FaHandsHelping />, type: "page" },
        { name: "CSR Partnership", path: "/csr", icon: <FaStar />, type: "page" },
        { name: "Partner With Us", path: "/partnership", icon: <FaHandHoldingHeart />, type: "page" },
      ],
    },
    {
      name: "Help & Information",
      path: "/request-help",
      icon: <FaBookOpen />,
      type: "dropdown",
      dropdown: [
        { name: "How to Request Help", path: "/request-help", icon: <FaHandsHelping />, type: "page" },
        { name: "Blog & Awareness", path: "/blog", icon: <FaBookOpen />, type: "page" },
      ],
    },
    {
      name: "Media",
      path: "/media",
      icon: <FaFileAlt />,
      type: "page",
    },
    {
      name: "Careers",
      path: "/careers",
      icon: <FaBriefcase />,
      type: "page",
    },
    {
      name: "Contact Us",
      path: "/contact",
      icon: <FaUserCircle />,
      type: "page",
    },
    {
      name: "Request Help",
      path: "/request-help",
      icon: <FaHandsHelping />,
      type: "page",
    },
    {
      name: "Donate",
      path: "/donation",
      icon: <FaDonate />,
      type: "page",
    },
  ];

  const iconByPath = new Map<string, ReactNode>();
  for (const item of defaultNavItems) {
    iconByPath.set(item.path, item.icon);
    item.dropdown?.forEach((child) => iconByPath.set(child.path, child.icon));
  }
  const fromMenu = (item: HeaderMenuItem): NavItem => {
    const children = (item.children ?? []).map(fromMenu);
    return {
      name: item.label,
      path: item.path,
      icon: iconByPath.get(item.path) ?? <FaStar />,
      type: children.length ? "dropdown" : "page",
      newTab: item.openInNewTab,
      dropdown: children.length ? children : undefined,
    };
  };
  // A link saved twice in the admin menu (e.g. two "Donate" entries) is drawn once, so the bar stays one row.
  const seenLinks = new Set<string>();
  const menuNavItems: NavItem[] | null = headerMenu
    ? headerMenu.map(fromMenu).filter((item) => {
        const k = item.dropdown ? `menu:${item.name}` : `link:${item.path}`;
        if (seenLinks.has(k)) return false;
        seenLinks.add(k);
        return true;
      })
    : null;

  // Fallback: Media and Careers always belong in the header. If the admin Header menu is missing
  // either one (anywhere, top level or dropdown), add the built-in link just before "Contact Us"
  // (or at the end). Everything else still comes from the admin menu exactly as saved.
  const withAlwaysOnLinks = (items: NavItem[]): NavItem[] => {
    const hasPath = (path: string) => items.some((item) => item.path === path || item.dropdown?.some((child) => child.path === path));
    const missing = defaultNavItems.filter((item) => (item.path === "/media" || item.path === "/careers") && !hasPath(item.path));
    if (missing.length === 0) return items;
    const contactIndex = items.findIndex((item) => item.path === "/contact");
    const at = contactIndex === -1 ? items.length : contactIndex;
    return [...items.slice(0, at), ...missing, ...items.slice(at)];
  };

  const navItems: NavItem[] = menuNavItems ? withAlwaysOnLinks(menuNavItems) : defaultNavItems;

  const allNavItems = navItems
    .map(item => {
      if (item.dropdown) {
        return {
          ...item,
          dropdown: item.dropdown.filter(child => !disabledPaths.includes(child.path))
        };
      }
      return item;
    })
    .filter(item => {
      if (disabledPaths.includes(item.path)) return false;
      if (item.dropdown && item.dropdown.length === 0) return false;
      return true;
    });
  const navKey = (item: Pick<NavItem, "name" | "path">, index: number) => `${item.name}:${item.path}:${index}`;

  const toggleDropdown = (itemName: string) => {
    setOpenDropdown(openDropdown === itemName ? null : itemName);
  };

  return (
    <>
      <nav
        className={`fixed ${hideTopBar ? "top-0" : "top-11"} left-0 w-full z-50 transition-all duration-200 ${
          scrolled
            ? "bg-[#fffdf9]/95 backdrop-blur-md shadow-[0_4px_20px_rgba(46,28,16,0.06)] border-b border-[#ebdcc7]/60 py-0"
            : "bg-[#fffaf2]/95 backdrop-blur-md border-b border-[#ebdcc7]/40 shadow-xs py-0"
        } font-sans`}
      >
        <div className="max-w-7xl mx-auto px-0">
          <div data-navbar-row className="flex items-center h-[68px] relative">
            <div className="flex-shrink-0 pl-2 min-[1296px]:pl-6 pr-4 lg:pr-2 xl:pr-4 py-1">
              <Link prefetch={false}
                href="/"
                onClick={() => {
                  setOpen(false);
                  setOpenDropdown(null);
                }}
                aria-label="Moksha Sewa home"
                className="block transition-all"
              >
                <div className="h-[72px] w-[72px] sm:h-20 sm:w-20">
                  <Image
                    src="/homelogo/mok.png"
                    alt="Moksha Sewa Logo"
                    width={110}
                    height={110}
                    priority
                    sizes="(max-width: 640px) 80px, 96px"
                    className="w-full h-full object-contain"
                  />
                </div>
              </Link>
            </div>
            <div className="hidden lg:flex items-center space-x-0 dropdown-container ml-auto h-full whitespace-nowrap text-[13px] xl:text-[15px] min-[1366px]:text-[16px]">
              {allNavItems.map((item, index) => (
                <div
                  key={navKey(item, index)}
                  className="relative group flex items-center h-full"
                >
                  {item.dropdown ? (
                    <button
                      onClick={() => toggleDropdown(item.name)}
                      className={`relative px-1 xl:px-1.5 min-[1366px]:px-2.5 py-2 transition-colors duration-200 flex items-center gap-1 h-full ${isItemActive(item)
                        ? "text-[#8B6A3E]"
                        : "text-[#5A4030] hover:text-[#8B6A3E]"
                        }`}
                    >
                      <span className="font-medium">{item.name}</span>
                      <HiChevronDown
                        className={`transition-transform duration-200 ${openDropdown === item.name ? "rotate-180" : ""}`}
                      />
                      <span
                        aria-hidden
                        className={`absolute inset-x-3 bottom-0 ${isServicesMenu(item) ? "lg:max-[1600px]:bottom-3" : ""} h-0.5 rounded-full bg-[#8B6A3E] transition-opacity ${isItemActive(item) ? "opacity-100" : "opacity-0"
                          }`}
                      />
                    </button>
                  ) : buttonVariant(item) === "donate" ? (
                    <Link prefetch={false}
                      href={item.path}
                      target={item.newTab ? "_blank" : undefined}
                      rel={item.newTab ? "noopener noreferrer" : undefined}
                      onClick={() => {
                        setOpen(false);
                        setOpenDropdown(null);
                      }}
                      className="donate-nav-sparkle group relative ml-1 flex items-center gap-1.5 overflow-hidden rounded-full border border-[#F4C46A] bg-gradient-to-r from-[#B76B16] via-[#E5A93E] to-[#B76B16] px-2 xl:px-2.5 min-[1366px]:px-3 py-1.5 text-[13px] xl:text-[15px] min-[1366px]:text-[16px] font-semibold text-white shadow-[0_0_18px_rgba(229,169,62,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_26px_rgba(229,169,62,0.72)]"
                    >
                      <span className="donate-nav-shine" aria-hidden />
                      <span className="relative z-10">{item.name}</span>
                      <FaStar className="donate-star donate-star-one" aria-hidden />
                      <FaStar className="donate-star donate-star-two" aria-hidden />
                    </Link>
                  ) : buttonVariant(item) === "request" ? (
                    <Link prefetch={false}
                      href={item.path}
                      target={item.newTab ? "_blank" : undefined}
                      rel={item.newTab ? "noopener noreferrer" : undefined}
                      onClick={() => {
                        setOpen(false);
                        setOpenDropdown(null);
                      }}
                      className="ml-1 flex items-center gap-1.5 rounded-full bg-[#8B6A3E] px-2 xl:px-2.5 min-[1366px]:px-3 py-1.5 text-[13px] xl:text-[15px] min-[1366px]:text-[16px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#73532F] hover:shadow-md"
                    >
                      {item.name}
                    </Link>
                  ) : item.path.startsWith("#") ? (
                    <button
                      onClick={() => handleNavigation(item.path)}
                      aria-current={isItemActive(item) ? "page" : undefined}
                      className={`relative px-1 xl:px-1.5 min-[1366px]:px-2.5 py-2 transition-colors duration-200 flex items-center gap-1 h-full ${isItemActive(item)
                        ? "text-[#8B6A3E]"
                        : "text-[#5A4030] hover:text-[#8B6A3E]"
                        }`}
                    >
                      <span className="font-medium">{item.name}</span>
                      <span
                        aria-hidden
                        className={`absolute inset-x-3 bottom-3 h-0.5 rounded-full bg-[#8B6A3E] transition-opacity ${isItemActive(item) ? "opacity-100" : "opacity-0"
                          }`}
                      />
                    </button>
                  ) : (
                    <Link prefetch={false}
                      href={item.path}
                      target={item.newTab ? "_blank" : undefined}
                      rel={item.newTab ? "noopener noreferrer" : undefined}
                      onClick={() => {
                        setOpen(false);
                        setOpenDropdown(null);
                      }}
                      aria-current={isItemActive(item) ? "page" : undefined}
                      className={`relative px-1 xl:px-1.5 min-[1366px]:px-2.5 py-2 transition-colors duration-200 flex items-center gap-1 h-full ${isItemActive(item)
                        ? "text-[#8B6A3E]"
                        : "text-[#5A4030] hover:text-[#8B6A3E]"
                        }`}
                    >
                      <span className="font-medium">{item.name}</span>
                      <span
                        aria-hidden
                        className={`absolute inset-x-3 bottom-3 h-0.5 rounded-full bg-[#8B6A3E] transition-opacity ${isItemActive(item) ? "opacity-100" : "opacity-0"
                          }`}
                      />
                    </Link>
                  )}

                  {item.dropdown && (
                    <div
                      className={`absolute left-0 top-[100%] w-64 bg-white border border-gray-200 transition-all duration-200 z-50 rounded-lg shadow-2xl ${openDropdown === item.name
                        ? "opacity-100 visible translate-y-0"
                        : "opacity-0 invisible -translate-y-2"
                        }`}
                    >
                      <div className="py-2">
                        {item.dropdown.map((subItem, subIndex) => (
                          subItem.path.startsWith("#") ? (
                            <button
                              key={navKey(subItem, subIndex)}
                              onClick={() => !subItem.disabled && handleNavigation(subItem.path)}
                              disabled={subItem.disabled}
                              aria-current={isPathActive(subItem.path) ? "page" : undefined}
                              className={`flex items-center space-x-2 w-full px-4 py-2 transition-all duration-150 ${subItem.disabled ? "cursor-not-allowed bg-gray-50 text-[#5A4030]/45" : isPathActive(subItem.path) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-50"
                                }`}
                            >
                              <span className={isPathActive(subItem.path) ? "text-[#8B6A3E] w-5" : "text-[#5A4030]/80 w-5"}>
                                {subItem.icon}
                              </span>
                              <span className={`font-medium flex-1 text-left ${isPathActive(subItem.path) ? "text-[#8B6A3E]" : "text-[#5A4030]"}`}>
                                {subItem.name}
                              </span>
                            </button>
                          ) : (
                            <Link prefetch={false}
                              key={navKey(subItem, subIndex)}
                              href={subItem.path}
                              target={subItem.newTab ? "_blank" : undefined}
                              rel={subItem.newTab ? "noopener noreferrer" : undefined}
                              onClick={() => {
                                setOpen(false);
                                setOpenDropdown(null);
                              }}
                              aria-current={isPathActive(subItem.path) ? "page" : undefined}
                              className={`flex items-center space-x-2 w-full px-4 py-2 transition-all duration-150 ${subItem.disabled ? "cursor-not-allowed pointer-events-none bg-gray-50 text-[#5A4030]/45" : isPathActive(subItem.path) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-50"
                                }`}
                            >
                              <span className={isPathActive(subItem.path) ? "text-[#8B6A3E] w-5" : "text-[#5A4030]/80 w-5"}>
                                {subItem.icon}
                              </span>
                              <span className={`font-medium flex-1 text-left ${isPathActive(subItem.path) ? "text-[#8B6A3E]" : "text-[#5A4030]"}`}>
                                {subItem.name}
                              </span>
                            </Link>
                          )
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Music Toggle Icon with hover effect and larger size */}
              <button
                type="button"
                data-moksha-music-toggle="true"
                onClick={toggleMusic}
                title={isMusicOn ? "Mute Music" : "Play Music"}
                aria-label="Toggle Music"
                aria-pressed={isMusicOn}
                className="group relative ml-2.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8B6A3E] text-white shadow-sm transition-all duration-300 hover:scale-110 hover:bg-[#73532F] hover:shadow-[0_4px_14px_rgba(139,106,62,0.4)] active:scale-95"
              >
                {isMusicOn ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-white transition-transform duration-200 group-hover:scale-110"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H3v6h3l5 4V5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 9a3 3 0 010 6m3-8a7 7 0 010 10" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-white transition-transform duration-200 group-hover:scale-110"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l6 6M15 9l-6 6" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H3v6h3l5 4V5z" />
                  </svg>
                )}
              </button>
            </div>

            <div className="lg:hidden ml-auto flex items-center gap-1.5">
              <button
                type="button"
                data-moksha-music-toggle="true"
                onClick={toggleMusic}
                title={isMusicOn ? "Mute Music" : "Play Music"}
                aria-label="Toggle Music"
                aria-pressed={isMusicOn}
                className="group flex h-9 w-9 items-center justify-center rounded-full bg-[#8B6A3E] text-white transition-all duration-300 hover:scale-105 hover:bg-[#73532F] active:scale-95"
              >
                {isMusicOn ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4.5 w-4.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H3v6h3l5 4V5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 9a3 3 0 010 6m3-8a7 7 0 010 10" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4.5 w-4.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l6 6M15 9l-6 6" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H3v6h3l5 4V5z" />
                  </svg>
                )}
              </button>

              <button
                onClick={() => setOpen(!open)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                className="w-10 h-10 flex items-center justify-center text-[#4A2F2A]"
              >
                {open ? (
                  <HiX className="w-6 h-6" />
                ) : (
                  <HiMenu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {open && (
        <div
          data-lenis-prevent
          className={`phone-menu lg:hidden fixed left-0 ${hideTopBar ? "top-12 max-md:top-[69px]" : "top-24 max-md:top-[113px]"
            } w-full max-h-[calc(100vh-48px)] overflow-y-auto bg-white/95 backdrop-blur-xl shadow-lg z-40 font-sans`}
        >
          <div className="px-3 py-3 space-y-0.5">
            {allNavItems.map((item, index) => (
              <div key={navKey(item, index)} className="dropdown-container">
                {item.dropdown ? (
                  <button
                    onClick={() => toggleDropdown(item.name)}
                    className={`flex items-center justify-between w-full px-3 py-2 rounded-lg ${isItemActive(item) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-50"
                      }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-base">{item.icon}</span>
                      <span className="text-[16px] font-medium">
                        {item.name}
                      </span>
                    </div>
                    <HiChevronDown
                      className={`transition-transform duration-200 ${openDropdown === item.name ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                ) : buttonVariant(item) === "donate" ? (
                  <Link prefetch={false}
                    href={item.path}
                    target={item.newTab ? "_blank" : undefined}
                    rel={item.newTab ? "noopener noreferrer" : undefined}
                    onClick={() => {
                      setOpen(false);
                      setOpenDropdown(null);
                    }}
                    aria-current={isItemActive(item) ? "page" : undefined}
                    className="donate-nav-sparkle relative flex w-full items-center space-x-2 overflow-hidden rounded-lg border border-[#F4C46A] bg-gradient-to-r from-[#B76B16] via-[#E5A93E] to-[#B76B16] px-3 py-2 text-white shadow-[0_0_18px_rgba(229,169,62,0.38)]"
                  >
                    <span className="donate-nav-shine" aria-hidden />
                    <span className="relative z-10 text-[16px] font-semibold">{item.name}</span>
                    <FaStar className="donate-star donate-star-one" aria-hidden />
                    <FaStar className="donate-star donate-star-two" aria-hidden />
                  </Link>
                ) : item.path.startsWith("#") ? (
                  <button
                    onClick={() => handleNavigation(item.path)}
                    aria-current={isItemActive(item) ? "page" : undefined}
                    className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${isItemActive(item) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-50"
                      }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="text-[16px] font-medium">{item.name}</span>
                  </button>
                ) : (
                  <Link prefetch={false}
                    href={item.path}
                    target={item.newTab ? "_blank" : undefined}
                    rel={item.newTab ? "noopener noreferrer" : undefined}
                    onClick={() => {
                      setOpen(false);
                      setOpenDropdown(null);
                    }}
                    aria-current={isItemActive(item) ? "page" : undefined}
                    className={`flex items-center space-x-2 w-full px-3 py-2 rounded-lg ${isItemActive(item) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-50"
                      }`}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span className="text-[16px] font-medium">{item.name}</span>
                  </Link>
                )}

                {openDropdown === item.name && item.dropdown && (
                  <div className="ml-5 mt-1 space-y-0.5 bg-white rounded-lg p-1.5 border border-gray-100">
                    {item.dropdown.map((subItem, subIndex) => (
                      subItem.path.startsWith("#") ? (
                        <button
                          key={navKey(subItem, subIndex)}
                          onClick={() => {
                            if (!subItem.disabled) {
                              handleNavigation(subItem.path);
                              setOpen(false);
                            }
                          }}
                          disabled={subItem.disabled}
                          aria-current={isPathActive(subItem.path) ? "page" : undefined}
                          className={`flex items-center space-x-2 w-full px-3 py-1.5 rounded-md transition-all duration-150 ${subItem.disabled ? "cursor-not-allowed bg-gray-50 text-[#5A4030]/45" : isPathActive(subItem.path) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-100"
                            }`}
                        >
                          <span className={isPathActive(subItem.path) ? "text-[#8B6A3E]" : "text-[#5A4030]/70"}>
                            {subItem.icon}
                          </span>
                          <span className="text-[16px] font-medium">
                            {subItem.name}
                          </span>
                        </button>
                      ) : (
                        <Link prefetch={false}
                          key={navKey(subItem, subIndex)}
                          href={subItem.path}
                          target={subItem.newTab ? "_blank" : undefined}
                          rel={subItem.newTab ? "noopener noreferrer" : undefined}
                          onClick={() => {
                            setOpen(false);
                            setOpenDropdown(null);
                          }}
                          aria-current={isPathActive(subItem.path) ? "page" : undefined}
                          className={`flex items-center space-x-2 w-full px-3 py-1.5 rounded-md transition-all duration-150 ${subItem.disabled ? "cursor-not-allowed pointer-events-none bg-gray-50 text-[#5A4030]/45" : isPathActive(subItem.path) ? "bg-[#8B6A3E]/10 text-[#8B6A3E]" : "text-[#5A4030] hover:bg-gray-100"
                            }`}
                        >
                          <span className={isPathActive(subItem.path) ? "text-[#8B6A3E]" : "text-[#5A4030]/70"}>
                            {subItem.icon}
                          </span>
                          <span className="text-[16px] font-medium">
                            {subItem.name}
                          </span>
                        </Link>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </>
  );
}
