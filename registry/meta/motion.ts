import type { Category } from "./types.ts";

export const motion: Category = {
  slug: "motion",
  title: "Motion and text",
  description: "Animated text, effects and small delights.",
  items: [
    { name: "text-reveal", title: "Text reveal", description: "Text that arrives word by word or letter by letter, once, in view.", use: "one headline per page.", avoid: "body text or anything people need right away.", keywords: ["blur in", "animate text"] },
    { name: "text-shimmer", title: "Text shimmer", description: "A light that passes across muted text.", use: "labels for work in progress, such as Thinking.", avoid: "headings and static labels.", keywords: ["shiny text", "loading text"] },
    { name: "text-morph", title: "Text morph", description: "Text whose shared letters slide to their new place.", use: "button and status labels that change.", avoid: "long sentences.", keywords: ["word swap"] },
    { name: "text-scramble", title: "Text scramble", description: "Letters that settle from random glyphs.", use: "codes, IDs and playful labels in monospace.", avoid: "body text.", keywords: ["decode", "glitch"] },
    { name: "typewriter", title: "Typewriter", description: "Words typed and replaced in a slot that never changes width.", use: "a rotating word in a headline.", keywords: ["typing", "rotating words"] },
    { name: "number-ticker", title: "Number ticker", description: "Digits that roll to a new value in any number format.", use: "live counts, totals and prices.", avoid: "values that change several times a second.", keywords: ["counter", "odometer", "count up"] },
    { name: "marquee", title: "Marquee", description: "A looping row that pauses on hover and focus.", use: "logos and short quotes.", avoid: "content people must read.", keywords: ["logo wall", "ticker"] },
    { name: "confetti", title: "Confetti", description: "A burst of paper from a button or point.", use: "a rare moment worth celebrating.", avoid: "routine success; use toast.", keywords: ["celebrate"] },
    { name: "tilt-card", title: "Tilt card", description: "A surface that leans toward the pointer with a soft glare.", use: "a single hero object, such as a pass or a card.", avoid: "lists of cards.", keywords: ["3d", "parallax"] },
    { name: "spotlight-card", title: "Spotlight card", description: "A card whose edge lights up near the pointer.", use: "feature grids on marketing pages.", avoid: "dense product screens; use card.", keywords: ["hover glow"] },
    { name: "border-beam", title: "Border beam", description: "A light that travels around an edge.", use: "showing that a card or input is working.", avoid: "decoration on idle surfaces.", keywords: ["animated border"] },
    { name: "magnetic", title: "Magnetic", description: "A wrapper that pulls its child toward the pointer.", use: "one standout button on a landing page.", avoid: "controls inside forms and toolbars.", keywords: ["hover", "cursor"] },
    { name: "dot-field", title: "Dot field", description: "A dot grid that parts around the pointer.", use: "the background of a hero or empty canvas.", keywords: ["background", "grid"] },
    { name: "icon-swap", title: "Icon swap", description: "One icon turning into another in place.", use: "toggles such as play and pause.", keywords: ["icon morph", "transition"] },
    { name: "auto-height", title: "Auto height", description: "A box that glides to the height of its content.", use: "forms and panels whose content changes.", keywords: ["resize", "animate height"] },
    { name: "scroll-progress", title: "Scroll progress", description: "A line that fills as the page scrolls.", use: "long articles.", keywords: ["reading progress"] },
  ],
};
