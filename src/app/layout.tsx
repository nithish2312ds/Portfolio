import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Barlow_Semi_Condensed, JetBrains_Mono } from "next/font/google";
import { profile } from "@/data/profile";
import "./globals.css";

// Type: the Barlow family (the DIN-style lettering of road signs) – condensed
// for the big words, regular for reading, an italic semi-condensed for the
// human voice – plus a mono reserved for numbers (distances, dates, codes).
const body = Barlow({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const voice = Barlow_Semi_Condensed({ variable: "--font-voice", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });
const mono = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "700"] });
const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const description = `A cinematic 3D portfolio. Ride the highway through the work of ${profile.name}: AI engineering, multi-agent systems, data pipelines and backend systems.`;

// Set NEXT_PUBLIC_SITE_URL (e.g. https://<user>.github.io/<repo>) to get absolute
// Open Graph URLs; without it the tags are still emitted, just relative.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
// Next prepends basePath to generated URLs itself, so metadataBase must be the bare origin.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(new URL(siteUrl).origin) : undefined,
  title: `${profile.name} — The Highway | ${profile.roles.join(" & ")}`,
  description,
  applicationName: "The Highway",
  alternates: { canonical: `${basePath}/` },
  authors: [{ name: profile.name }],
  openGraph: {
    title: `${profile.name} — The Highway`,
    description: profile.tagline,
    siteName: "The Highway",
    type: "website",
    locale: "en_AU",
    // og:url must be absolute; only emit it when the site URL is configured.
    url: siteUrl ? `${basePath}/` : undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — The Highway`,
    description: profile.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${mono.variable} ${display.variable} ${voice.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#0a0a0b] text-[#f2efe9]">
        {children}
        <noscript>
          <main style={{ maxWidth: 640, margin: "0 auto", padding: "4rem 1.5rem" }}>
            <h1>{profile.name}</h1>
            <p>{profile.title}</p>
            <p>{profile.summary}</p>
            <p>This portfolio is an interactive 3D ride and needs JavaScript. You can reach me at{" "}
              <a href={`mailto:${profile.links.email}`}>{profile.links.email}</a>, on{" "}
              <a href={profile.links.linkedin}>LinkedIn</a> or{" "}
              <a href={profile.links.github}>GitHub</a>.</p>
          </main>
        </noscript>
      </body>
    </html>
  );
}
