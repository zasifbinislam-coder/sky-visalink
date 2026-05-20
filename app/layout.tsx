import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { WhatsAppButton } from "@/components/whatsapp-button";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sky-visalink.vercel.app";
const SITE_TITLE = "SKY VISALink — Your Gateway to the World";
const SITE_DESC =
  "Premium visa processing, global tour packages, air ticketing, and hotel reservations. Trusted by travellers worldwide.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s · SKY VISALink" },
  description: SITE_DESC,
  keywords: [
    "SKY VISALink",
    "visa processing Bangladesh",
    "tour packages",
    "air ticketing",
    "Bangladesh travel agency",
    "tourist visa Bangladesh",
    "student visa Bangladesh",
    "work permit visa",
    "ভিসা প্রসেসিং",
  ],
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "SKY VISALink",
    title: SITE_TITLE,
    description:
      "Seamless visa processing, flight ticketing & unforgettable tour packages.",
    locale: "en_US",
    alternateLocale: ["bn_BD"],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description:
      "Seamless visa processing, flight ticketing & unforgettable tour packages.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "travel",
};

const travelAgencySchema = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "SKY VISALink",
  alternateName: "SKY VISA Link",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.jpg`,
  description: SITE_DESC,
  telephone: "+60 11-6912 9162",
  email: "skyvisalink@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressCountry: "MY",
  },
  areaServed: ["BD", "MY", "Asia"],
  knowsLanguage: ["en", "bn", "ms"],
  sameAs: ["https://www.facebook.com/profile.php?id=61589069131768"],
  makesOffer: [
    { "@type": "Offer", category: "Tourist Visa" },
    { "@type": "Offer", category: "Student Visa" },
    { "@type": "Offer", category: "Work Permit Visa" },
    { "@type": "Offer", category: "Tour Packages" },
    { "@type": "Offer", category: "Air Ticketing" },
    { "@type": "Offer", category: "Hotel Reservation" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(travelAgencySchema) }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
