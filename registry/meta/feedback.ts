import type { Category } from "./types.ts";

export const feedback: Category = {
  slug: "feedback",
  title: "Feedback",
  description: "Status, progress and results.",
  items: [
    { name: "spinner", title: "Spinner", description: "An eight-blade spinner that inherits text color.", use: "short waits with no known progress.", keywords: ["loader", "loading"] },
  ],
};
