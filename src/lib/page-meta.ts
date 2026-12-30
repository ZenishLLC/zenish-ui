import type { Metadata } from "next";
import { siteUrl } from "./site";

export const shareImage = { url: `${siteUrl}/share.png`, width: 1200, height: 630, alt: "Zenish UI: good interfaces, installed by name" };

/** Title, description and share details for one page. `path` starts and ends with a slash. */
export const pageMeta = (path: string, title: string, description: string): Metadata => ({
  title,
  description,
  alternates: { canonical: `${siteUrl}${path}` },
  openGraph: { title, description, url: `${siteUrl}${path}`, type: "website", siteName: "Zenish UI", images: [shareImage] },
});
