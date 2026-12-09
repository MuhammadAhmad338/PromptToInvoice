import "./globals.css"
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import SiteNav, { SiteNavFallback } from "@/components/SiteNav";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";


const googleSansFlex = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  subsets: ["latin"],
});

const googleSansCode = Google_Sans_Code({
  variable: "--font-google-sans-code",
  subsets: ["latin"],
});

const TITLE = "PromptToInvoice — Describe the work, get the invoice";
const DESCRIPTION =
  "AI-powered invoicing for freelancers and small businesses. Turn plain language into professional, ready-to-send invoices in seconds.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "PromptToInvoice",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "PromptToInvoice",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSansFlex.variable} ${googleSansCode.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <header className="no-print sticky top-0 z-20 border-b border-black/5 bg-white/80 backdrop-blur">
          <nav className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold text-navy">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand text-sm font-bold text-white">
                P
              </span>
              <span className="truncate">PromptToInvoice</span>
            </Link>
            <Suspense fallback={<SiteNavFallback />}>
              <SiteNav />
            </Suspense>
          </nav>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="no-print border-t border-black/5 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm sm:px-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xs">
              <div className="flex items-center gap-2 font-semibold text-navy">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-xs font-bold text-white">P</span>
                PromptToInvoice
              </div>
              <p className="mt-2 text-slate-500">
                Describe the work, get the invoice. Built for freelancers and small businesses in the US &amp; Europe.
              </p>
              <p className="mt-3 text-slate-400">
                PromptToInvoice ·{" "}
                <a href={SITE_URL} className="hover:text-navy">{SITE_DOMAIN}</a>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-slate-600">
              <Link href="/#how" className="hover:text-navy">How it works</Link>
              <Link href="/dashboard" className="hover:text-navy">Dashboard</Link>
              <Link href="/#pricing" className="hover:text-navy">Pricing</Link>
              <Link href="/create" className="hover:text-navy">New invoice</Link>
              <Link href="/signup" className="hover:text-navy">Create account</Link>
              <Link href="/account" className="hover:text-navy">Account</Link>
              <Link href="/privacy" className="hover:text-navy">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-navy">Terms of Service</Link>
              <Link href="/refunds" className="hover:text-navy">Refund Policy</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
