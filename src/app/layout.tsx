import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import "./globals.css";

const body = Mukta({
  variable: "--font-body",
  subsets: ["devanagari", "latin"],
  weight: ["400", "600", "700"],
});

const heading = Baloo_2({
  variable: "--font-heading",
  subsets: ["devanagari", "latin"],
});

export const metadata: Metadata = {
  title: "भनक · Bhanak",
  description: "Scam call warning for elders and their families.",
};

export const viewport: Viewport = {
  themeColor: "#211b52",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
