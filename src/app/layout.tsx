// src/app/layout.tsx
import "./globals.css";
import { ReactNode } from "react";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.limitless-life.co"),
  title: "Limitless Life | The Lifestyle Health Programme",
  description:
    "The 12-week system that has helped hundreds of high-performing men break free from burnout and build unstoppable energy without sacrificing success",
  alternates: {
    canonical: "https://www.limitless-life.co",
  },
  openGraph: {
    title: "Limitless Life | The Lifestyle Health Programme",
    description:
      "The 12-week system that has helped hundreds of high-performing men break free from burnout and build unstoppable energy without sacrificing success",
    url: "https://www.limitless-life.co",
    siteName: "Limitless Life",
    images: [
      {
        url: "/images/THE%20LIFESTYLE%20ATHLETE%20PREVIEW%20CARD-hd.png",
        width: 1200,
        height: 630,
        alt: "Limitless Life - The Lifestyle Athlete",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Limitless Life | The Lifestyle Health Programme",
    description:
      "The 12-week system that has helped hundreds of high-performing men break free from burnout and build unstoppable energy without sacrificing success",
    images: ["/images/THE%20LIFESTYLE%20ATHLETE%20PREVIEW%20CARD-hd.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.limitless-life.co/#organization",
      name: "Limitless Life",
      url: "https://www.limitless-life.co",
      logo: "https://www.limitless-life.co/images/THE-LIMITLESS-PILL-FINAL.png",
      description:
        "The 12-week lifestyle health and energy programme for high-performing men.",
    },
    {
      "@type": "WebSite",
      "@id": "https://www.limitless-life.co/#website",
      url: "https://www.limitless-life.co",
      name: "Limitless Life",
      publisher: {
        "@id": "https://www.limitless-life.co/#organization",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={{ backgroundColor: '#0B151B' }}>
      <head>
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="icon" href="/favicons.ico" />
        <link rel="apple-touch-icon" href="/favicons.ico" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body style={{ backgroundColor: '#0B151B', margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
