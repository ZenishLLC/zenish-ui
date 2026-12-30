import type { Category } from "./types.ts";

export const feedback: Category = {
  slug: "feedback",
  title: "Feedback",
  description: "Status, progress and results.",
  items: [
    { name: "spinner", title: "Spinner", description: "An eight-blade spinner that inherits text color.", use: "short waits with no known progress.", keywords: ["loader", "loading"] },
    { name: "toast", title: "Toast", description: "Stacked notifications with tones, actions, promises and swipe to dismiss.", use: "confirming a finished action or reporting a background result.", avoid: "errors tied to one field; use field.", keywords: ["notification", "snackbar", "sonner"] },
    { name: "alert", title: "Alert", description: "An inline message in five tones with room for one action.", use: "a condition that affects the page the person is on.", keywords: ["callout", "banner"] },
    { name: "progress", title: "Progress", description: "A labeled bar with known or unknown progress.", use: "uploads, imports and quotas.", keywords: ["loading bar", "meter"] },
    { name: "skeleton", title: "Skeleton", description: "Shimmering placeholders for boxes and text.", use: "holding the layout while content loads.", keywords: ["placeholder", "loading"] },
    { name: "empty-state", title: "Empty state", description: "An illustration, a reason and one next step.", use: "lists and pages with nothing in them yet.", keywords: ["blank slate", "no results"] },
    { name: "live-island", title: "Live island", description: "A dark pill for one ongoing activity that opens in place.", use: "a call, timer or upload that continues while people work.", keywords: ["dynamic island", "activity"] },
    { name: "countdown", title: "Countdown", description: "Days to seconds with rolling digits.", use: "launches, sales and deadlines.", keywords: ["timer", "clock"] },
    { name: "loader", title: "Loader", description: "Six animated ways to wait that scale with text.", use: "a page, panel or button that is loading.", avoid: "content whose shape is known; use skeleton.", keywords: ["spinner", "dots", "loading animation"] },
    { name: "notification-stack", title: "Notification stack", description: "Notifications resting in a pile that fans out, with swipe to dismiss.", use: "grouping several notices from one source.", avoid: "a full history; use notification-center.", keywords: ["notifications", "pile", "ios"] },
    { name: "pull-to-refresh", title: "Pull to refresh", description: "A scroll area that reloads when pulled past its top.", use: "feeds and lists on phones.", keywords: ["refresh", "mobile"] },
  ],
};
