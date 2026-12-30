import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Gabarito } from "next/font/google";
import { GROUND, LEVEL_CSS } from "./toy";
import "./globals.css";

const bagel = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--fat" });
const gabarito = Gabarito({ subsets: ["latin"], variable: "--text" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ragetyping.com";

const DESCRIPTION =
  "Type your anger at a squishy that gets madder with you. Stop, and it pops. One brutally honest sentence is all that is left. We never store what you type.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Rage Typing: type your anger, watch it pop",
    template: "%s | Rage Typing",
  },
  description: DESCRIPTION,
  applicationName: "Rage Typing",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: "Rage Typing",
    locale: "en_US",
    url: "/",
    title: "Rage Typing: type your anger, watch it pop",
    description: DESCRIPTION,
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rage Typing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rage Typing: type your anger, watch it pop",
    description: DESCRIPTION,
    images: ["/api/og"],
  },
};

export const viewport: Viewport = {
  themeColor: GROUND[0],
  colorScheme: "light",
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Rage Typing",
  url: SITE,
  description: DESCRIPTION,
  applicationCategory: "EntertainmentApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  creator: {
    "@type": "Organization",
    name: "Cyberdine Systems",
    url: "https://www.cyberdinesystems.be/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bagel.variable} ${gabarito.variable}`}>
      <body>
        <style dangerouslySetInnerHTML={{ __html: LEVEL_CSS }} />
        {children}
        <script
          type="application/ld+json"
          // Static object defined above, so there is no user input to escape.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </body>
    </html>
  );
}
