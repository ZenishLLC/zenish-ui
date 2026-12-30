import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { demoLinkScript } from "@/site/lib/demo-links";
import { lookScript } from "@/site/lib/look";
import { shareImage } from "@/site/lib/page-meta";
import { siteUrl } from "@/site/lib/site";
import "./globals.css";

const description = "Open source React components, charts, agent interfaces and full screens that your coding agent can install by name.";

export const metadata: Metadata = {
  metadataBase: new URL(`${siteUrl}/`),
  title: { default: "Zenish UI: React components for coding agents", template: "%s · Zenish UI" },
  description,
  openGraph: { type: "website", siteName: "Zenish UI", locale: "en_US", images: [shareImage] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1011" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans text-sm antialiased">
        <script dangerouslySetInnerHTML={{ __html: `${lookScript};${demoLinkScript}` }} />
        {children}
      </body>
    </html>
  );
}
