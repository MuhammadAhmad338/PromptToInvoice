import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="animate-float">
        <LogoMark className="h-20 w-auto" animated />
      </div>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold text-navy">This page isn’t on the invoice</h1>
      <p className="mt-2 text-slate-600">The page you’re looking for doesn’t exist or has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-brand-dark">
          Back to home
        </Link>
        <Link href="/create" className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-navy transition hover:-translate-y-0.5 hover:bg-white">
          Create an invoice
        </Link>
      </div>
    </main>
  );
}
