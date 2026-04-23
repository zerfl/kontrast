import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
})

function getRequiredEnv(name: "SITE_URL" | "SITE_NAME") {
  const value = process.env[name]

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

const SITE_URL = getRequiredEnv("SITE_URL")
const SITE_NAME = getRequiredEnv("SITE_NAME")
const SITE_TITLE =
  "kontrast — WCAG accessible color pairs"
const SITE_DESCRIPTION =
  "A precision tool for engineering WCAG-compliant color pairs. Lock a color, pick an algorithm, and tune the brightness bias until it passes AA or AAA. Built for designers and engineers who care about accessibility."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — kontrast",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "contrast",
    "color contrast",
    "color contrast checker",
    "wcag",
    "wcag 2.2",
    "wcag aa",
    "wcag aaa",
    "a11y",
    "accessibility",
    "web accessibility",
    "color pairing",
    "color palette",
    "accessible colors",
    "design tools",
    "frontend tools",
    "developer tools",
    "ui engineering",
    "kontrast",
  ],
  authors: [{ name: "kontrast" }],
  creator: "kontrast",
  publisher: "kontrast",
  category: "design",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === "production" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
          )}
      </body>
    </html>
  )
}
