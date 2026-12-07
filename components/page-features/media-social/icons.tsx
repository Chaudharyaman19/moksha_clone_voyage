// Line icons of the Social Media & Reels page, drawn like the design (24×24, round caps, currentColor)

type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const ArrowRightIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

export const ArrowLeftIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const ArrowDownIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M12 4v15M6 13l6 6 6-6" />
  </svg>
);

export const ArrowUpRightIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M7 17 17 7M8.5 7H17v8.5" />
  </svg>
);

export const SearchIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);

/** three dots joined by two lines */
export const ShareIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={1.9} className={className}>
    <circle cx="18" cy="5.5" r="2.6" />
    <circle cx="6" cy="12" r="2.6" />
    <circle cx="18" cy="18.5" r="2.6" />
    <path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4" />
  </svg>
);

/** the white ring with a play triangle over a video's picture */
export const PlayBadge = ({ className = "" }: P) => (
  <svg viewBox="0 0 48 48" aria-hidden className={className}>
    <circle cx="24" cy="24" r="21.5" fill="rgb(0 0 0 / 0.22)" stroke="#fff" strokeWidth="3" />
    <path d="M19.5 15.5v17l14-8.5z" fill="#fff" />
  </svg>
);

export const CloseIcon = ({ className = "" }: P) => (
  <svg {...base} strokeWidth={2.2} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/** shown on a card whose post has no picture: the platform's mark */
export function PlatformMark({ platform, className = "" }: { platform: string; className?: string }) {
  switch (platform) {
    case "x":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
          <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L1.9 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
          <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.4-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.7v3h2.6V21h3.2Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
          <path d="M4.5 8.8h3.2V20H4.5V8.8ZM6.1 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM9.7 8.8h3.1v1.5h.1c.4-.8 1.5-1.8 3.1-1.8 3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.8c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V20H9.7V8.8Z" />
        </svg>
      );
    case "podcast":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" />
        </svg>
      );
    case "reddit":
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
          <ellipse cx="12" cy="14" rx="8" ry="5.5" />
          <circle cx="9" cy="13.5" r="1" fill="currentColor" />
          <circle cx="15" cy="13.5" r="1" fill="currentColor" />
          <path d="M9.5 16.5c1.4.9 3.6.9 5 0M12 8.5l1.2-4.5 4 1" />
          <circle cx="18.5" cy="5.2" r="1.3" />
        </svg>
      );
    default:
      // a folded newspaper
      return (
        <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M4 5.5h13v13.5H6a2 2 0 0 1-2-2V5.5Z" />
          <path d="M17 9h3v8a2 2 0 0 1-2 2h-1M7 9h7M7 12h7M7 15h4" strokeLinecap="round" />
        </svg>
      );
  }
}
