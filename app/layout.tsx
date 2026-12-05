import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import AuthNav from "@/components/AuthNav";
import MobileMenu from "@/components/MobileMenu";
import "./globals.css";

const googleSansFlex = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  subsets: ["latin"],
});

const googleSansCode = Google_Sans_Code({
  variable: "--font-google-sans-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PromptToInvoice — Describe the work, get the invoice",
  description:
    "AI-powered invoicing for freelancers and small businesses. Turn plain language into professional, ready-to-send invoices in seconds.",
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
            <div className="flex items-center gap-2 text-sm md:gap-6">
              <Link href="/#how" className="hidden text-slate-600 hover:text-navy md:block">
                How it works
              </Link>
              <Link href="/#pricing" className="hidden text-slate-600 hover:text-navy md:block">
                Pricing
              </Link>
              <Link href="/dashboard" className="hidden text-slate-600 hover:text-navy md:block">
                Dashboard
              </Link>
              <Link href="/account" className="hidden text-slate-600 hover:text-navy md:block">
                Account
              </Link>
              <AuthNav />
              <Link
                href="/create"
                className="shrink-0 whitespace-nowrap rounded-full bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
              >
                <span className="sm:hidden">Create</span>
                <span className="hidden sm:inline">Create invoice</span>
              </Link>
              <MobileMenu />
            </div>
          </nav>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="no-print border-t border-black/5 bg-white px-4 py-8 text-center text-sm text-slate-500">
          PromptToInvoice · Built for freelancers and small businesses in the US &amp; Europe
        </footer>
      </body>
    </html>
  );
}
