import type { Metadata } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// Load custom fonts
const tanPearl = localFont({
  src: "../../public/fonts/TAN-Pearl-Regular.woff2",
  variable: "--font-tan-pearl",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "IRIS 2027",
  description:
    "The official website of IRIS 2027. Indias's Premier Management Student-Run College Cultural Festival returns for 2027!",
  applicationName: "IRIS 2027",
  keywords: [
    "IRIS",
    "IIM",
    "Indore",
    "Madhya Pradesh",
    "IIM Indore",
    "PGP",
    "MBA",
    "Business",
    "Master of Business Administration",
    "IRIS 2027",
    "2027",
    "IRIS 2026",
    "2026",
    "IRIS IIM Indore",
    "IIM IRIS",
    "management fest",
    "management",
    "college fest",
    "fest",
    "Madhya Pradesh",
    "cultural fest",
    "college cultural fest",
    "engineering",
    "student fest India",
    "IRIS-ZENITH",
  ],
  authors: [{ name: "Systems & IT team of IRIS 2027" }],
  openGraph: {
    type: "website",
    title: "IRIS 2027",
    description:
    "The official website of IRIS 2027. Indias's Premier Management Student-Run College Cultural Festival returns for 2027!",
    url: "https://www.iris-iimidr.com/",
    siteName: "IRIS 2027",
    images: [
      {
        url: "https://www.iris-iimidr.com/",
        alt: "IRIS 2027 Logo",
      },
    ],
  },
  verification: {
    google: "u_D4irk99rP4PM6hQYcHiNDbZAvwjoduuU3eZeo5hA8",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" as="image" href="/images/landing/27THEME.png" />
      </head>
      <body className={`${tanPearl.variable} antialiased`}>
        <Navigation />
        <div id="root">{children}</div>
        <Footer />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
      </body>
    </html>
  );
}
