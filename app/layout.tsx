import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { SITE } from "@/content/site";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { EliteEffects } from "@/components/motion/EliteEffects";
import "./globals.css";
import "@/app/styles/motion.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk"
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono"
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.brand} ${SITE.programName} | ${SITE.summitName}`,
    template: `%s | ${SITE.brand} ${SITE.programName}`
  },
  description: `Where the known ends, the Renaissance awaits. Join ${SITE.totalSeats} selective ${SITE.brand} ${SITE.programName} ahead of ${SITE.summitName} (${SITE.datesFull}).`,
  openGraph: {
    title: `${SITE.brand} ${SITE.programName} | ${SITE.summitName}`,
    description: `${SITE.tagline} ${SITE.totalSeats} seats. 150+ campuses. ${SITE.datesFull}.`,
    type: "website",
    images: ["/assets/dtu-oat-night.jpg"]
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.brand} ${SITE.programName} | ${SITE.summitName}`,
    description: `${SITE.tagline} ${SITE.totalSeats} seats across 150+ campuses.`,
    images: ["/assets/dtu-oat-night.jpg"]
  },
  icons: {
    icon: "/assets/ecell-logo-dark.png"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SmoothScrollProvider>
          <PageTransition>{children}</PageTransition>
          <EliteEffects />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
