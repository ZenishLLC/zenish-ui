export type ItemMeta = {
  /** Matches the file name in registry/{ui,ai,charts,blocks}. */
  name: string;
  title: string;
  /** One sentence: what it is. */
  description: string;
  /** Finishes "Use it for ...". This is how an agent picks the right item. */
  use: string;
  /** Finishes "Not for ...", naming the better item when there is one. */
  avoid?: string;
  /** Shows the demo on a full page instead of a small frame. Blocks always do. */
  wide?: boolean;
  /** Other words people search for. */
  keywords?: string[];
};

export type Category = {
  slug: string;
  title: string;
  description: string;
  items: ItemMeta[];
};
