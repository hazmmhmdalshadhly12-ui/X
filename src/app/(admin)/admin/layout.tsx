import type { Metadata } from "next";
import { Amiri, Tajawal, Inter } from "next/font/google";
import "@/app/globals.css";

// لوحة التحكم عربية RTL فقط (لصاحب النشاط)
const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "لوحة التحكم | معرض الشاذلي",
    template: "%s | لوحة التحكم",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${amiri.variable} ${tajawal.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-sand/40 font-body">{children}</body>
    </html>
  );
}
