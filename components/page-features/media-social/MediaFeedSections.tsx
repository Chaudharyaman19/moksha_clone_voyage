"use client";

import { useMediaFeed } from "@/lib/mediaFeed";
import type { MediaFeed } from "@/lib/mediaFeed.core";
import { NewsReports } from "./NewsReports";
import { SocialPosts } from "./SocialPosts";

// The two lists of the page, fed by one read of Admin → Media Feed (the build's copy first, then the live one)

export function MediaFeedSections({ initial }: { initial: MediaFeed }) {
  const feed = useMediaFeed(initial);
  return (
    <>
      <SocialPosts items={feed.social} />
      <NewsReports items={feed.news} />
    </>
  );
}
