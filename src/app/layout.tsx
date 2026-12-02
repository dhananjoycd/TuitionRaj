import type { Metadata } from "next";
import { Hind_Siliguri, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali-fallback",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TuitionRaj.com — রাজশাহীতে ভেরিফাইড ও নিরাপদ হোম টিউটর খুঁজুন",
    template: "%s | TuitionRaj.com",
  },
  description:
    "রাজশাহীতে আপনার সন্তানের জন্য শতভাগ ভেরিফাইড ও নিরাপদ হোম টিউটর খুঁজুন অথবা আপনার এলাকার টিউশন সুযোগ দেখুন।",
  applicationName: "TuitionRaj.com",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth">
      <body className={`${hindSiliguri.variable} ${notoSansBengali.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
