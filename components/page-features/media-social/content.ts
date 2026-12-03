// "/media/social-media-reels": the built-in words of each section. Admin → Pages & CMS → Social Media & Reels saves the live
// ones (settings.mediaSocialPage, sections media-social-hero / -posts / -news / -back); these show while it loads, or when a
// field is left empty. The posts and news themselves come from Admin → Media Feed (lib/mediaFeed.ts).

export const MEDIA_SOCIAL_PAGE = "mediaSocialReels";

export const HERO = {
  eyebrow: "MEDIA ARCHIVE",
  title: "Social Media & Reels",
  description: "Browse short videos, social posts and community discussions about Moksha Sewa.",
  buttonLabel: "Explore Posts",
  buttonHref: "#posts",
  image: "/images/media/social-hero.webp",
  imageAlt: "A phone on a tripod recording a video at an exhibition",
};

export const POSTS = {
  title: "Social Posts, Videos & Discussions",
  searchPlaceholder: "Search posts",
  allLabel: "All posts",
  shortLabel: "Short videos",
  youtubeLabel: "YouTube",
  xLabel: "X",
  linkedinLabel: "LinkedIn",
  communityLabel: "Community",
  officialLabel: "Official",
  shortMeta: "Web reel",
  youtubeShortMeta: "YouTube Short",
  videoMeta: "YouTube",
  officialVideoMeta: "Official YouTube video",
  xMeta: "X post",
  threadMeta: "Community discussion",
  postMeta: "Social post",
  instagramMeta: "Instagram",
  facebookMeta: "Facebook",
  linkedinMeta: "LinkedIn",
  podcastMeta: "Podcast",
  reelSuffix: "reel",
  likesLabel: "Likes",
  commentsLabel: "Comments",
  repliesLabel: "Replies",
  sharesLabel: "Shares",
  repostsLabel: "Reposts",
  viewsLabel: "Views",
  watchReelLabel: "Watch Reel",
  watchVideoLabel: "Watch Video",
  viewPostLabel: "View Post",
  viewThreadLabel: "View Thread",
  listenLabel: "Listen",
  shareLabel: "Share",
  copiedText: "Link copied",
  loadMoreLabel: "Show More Posts",
  emptyText: "No posts found. Try another tab or search.",
};

export const NEWS = {
  title: "Related News Reports",
  subtitle: "Read how news outlets covered Moksha Sewa.",
  readLabel: "Read Report",
  viewAllLabel: "View All Digital News",
  /** empty: the button shows the rest of the reports on this page */
  viewAllHref: "",
};

export const BACK = { label: "Back to Media Archive", href: "/media" };
