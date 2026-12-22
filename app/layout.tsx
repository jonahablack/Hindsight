import type { Metadata } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const sourceSerif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin.woff2", style: "normal" },
    { path: "./fonts/source-serif-4-italic-latin.woff2", style: "italic" },
  ],
  variable: "--font-source-serif",
  weight: "200 900",
  display: "swap",
});

const franklin = localFont({
  src: "./fonts/libre-franklin-latin.woff2",
  variable: "--font-franklin",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "hindsight",
    template: "%s · hindsight",
  },
  description:
    "Case histories of new sciences and technologies: who adopted them, who opposed them, and which laws, trades, and habits changed around them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${franklin.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
