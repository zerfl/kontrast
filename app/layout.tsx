import type { Metadata } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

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

const SITE_URL = "https://kontrast.dev"
const SITE_NAME = "kontrast"
const SITE_TITLE =
  "kontrast — WCAG contrast engineer for accessible color pairs"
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
  generator: "v0.app",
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
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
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
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
