"use client";

import { useState } from "react";
import { trackShare } from "@/lib/mediaEngage";
import { ShareIcon } from "./icons";

// The phone's share sheet where there is one; otherwise the link is copied and "Link copied" shows for a moment.

export function ShareButton({ url, title, label, copiedText, className = "", itemId }: { url: string; title: string; label: string; copiedText: string; className?: string; itemId?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        if (itemId) trackShare(itemId, "native");
        return;
      } catch (error) {
        // closed by the visitor: nothing else to do
        if ((error as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (itemId) trackShare(itemId, "copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={share} aria-label={`${label}: ${title}`} className={`flex items-center justify-center rounded-md text-[#0b1a3c] transition hover:bg-[#eef0f8] ${className}`}>
        <ShareIcon className="size-[78%]" />
      </button>
      <span role="status" className={`pointer-events-none absolute right-0 bottom-full mb-1.5 rounded-md bg-[#0b1a3c] px-2 py-1 text-[12px] whitespace-nowrap text-white transition ${copied ? "opacity-100" : "opacity-0"}`}>
        {copied ? copiedText : ""}
      </span>
    </span>
  );
}
