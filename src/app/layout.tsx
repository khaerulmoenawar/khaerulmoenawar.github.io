import type { Metadata, Viewport } from "next";
import {
  Averia_Serif_Libre,
  DM_Mono,
  Geist,
  Inter,
  Inter_Tight,
} from "next/font/google";
import { ContactDrawer } from "@/components/ContactDrawer";
import { CustomCursor } from "@/components/CustomCursor";
import { EvidentiaLightbox } from "@/components/EvidentiaLightbox";
import { FilmGrain } from "@/components/FilmGrain";
import { MotionProvider } from "@/components/MotionProvider";
import { SiteOverlayProvider } from "@/components/SiteOverlayContext";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { PERSON, SOCIALS } from "@/data/portfolio";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

const averiaSerif = Averia_Serif_Libre({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-averia-serif",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist-sans",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#cdcdcd" },
    { media: "(prefers-color-scheme: dark)", color: "#131313" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://khaerulmoenawar.github.io"),
  title: `${PERSON.brandFull} — Human Resources Generalist & Industrial-Organizational Psychology`,
  description:
    "Portfolio and CV of Muhammad Khoerul Umam Ramdani (Khaerul Moenawar) — Industrial & Organizational Psychology graduate (GPA 3.81) experienced in multi-entity HR operations, payroll, BPJS reconciliation, high-volume assessment, writing, and photography.",
  authors: [{ name: PERSON.fullName }],
  keywords: [
    "Khaerul Moenawar",
    "Muhammad Khoerul Umam Ramdani",
    "Human Resources Generalist",
    "Industrial Organizational Psychology",
    "Payroll Administration",
    "HRIS",
    "BPJS Reconciliation",
    "Portfolio",
  ],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    url: "https://khaerulmoenawar.github.io/",
    title: `${PERSON.brandFull} — HR Generalist & IO Psychology`,
    description:
      "Organizations move fast. Their people systems rarely keep up. I build the clarity between them.",
    siteName: PERSON.brandFull,
    images: [{ url: "/images/abouts.webp", alt: `${PERSON.brandFull} portrait` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PERSON.brandFull} — HR Generalist & IO Psychology`,
    description:
      "Human Resources Generalist, IO Psychology graduate, writer & photographer based in Bogor / Jakarta.",
    images: ["/images/abouts.webp"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PERSON.fullName,
  alternateName: PERSON.brandFull,
  url: "https://khaerulmoenawar.github.io/",
  jobTitle: "Human Resources Generalist",
  email: `mailto:${PERSON.email}`,
  telephone: PERSON.phone,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Negeri Jakarta",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bogor / Jakarta",
    addressCountry: "ID",
  },
  sameAs: SOCIALS.map((social) => social.href),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} ${averiaSerif.variable} ${geistSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <MotionProvider>
          <SmoothScrollProvider>
            <SiteOverlayProvider>
              <CustomCursor />
              <FilmGrain />
              {children}
              <ContactDrawer />
              <EvidentiaLightbox />
            </SiteOverlayProvider>
          </SmoothScrollProvider>
        </MotionProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
