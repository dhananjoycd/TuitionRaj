import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const bengaliFont = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TuitionRaj — রাজশাহীতে উপযুক্ত টিউটর খুঁজুন",
    template: "%s | TuitionRaj",
  },
  description: "রাজশাহীতে টিউশনের জন্য শিক্ষক খুঁজুন অথবা টিউশনের সুযোগ দেখুন।",
  applicationName: "TuitionRaj",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth">
      <body className={bengaliFont.variable}>{children}</body>
    </html>
  );
}
