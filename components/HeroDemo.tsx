"use client";

import { useEffect, useState } from "react";
import { LogoMark, Sparkle } from "@/components/Logo";

type Example = {
  label: string;
  prompt: string;
  client: string;
  due: string;
  currency: "USD" | "EUR";
  lines: { desc: string; qty: number; rate: number }[];
  taxRate?: number;
};

const EXAMPLES: Example[] = [
  {
    label: "Consulting",
    prompt: "10 hours of consulting for Acme Corp at $120/hour, due in 30 days",
    client: "Acme Corp",
    due: "in 30 days",
    currency: "USD",
    lines: [{ desc: "Consulting services", qty: 10, rate: 120 }],
  },
  {
    label: "Design",
    prompt: "Logo design €850 and 3 social banners at €90 each for Studio Nord, 19% VAT, due in 14 days",
    client: "Studio Nord",
    due: "in 14 days",
    currency: "EUR",
    lines: [
      { desc: "Logo design", qty: 1, rate: 850 },
      { desc: "Social media banner", qty: 3, rate: 90 },
    ],
    taxRate: 19,
  },
  {
    label: "Development",
    prompt: "Website build for Bloom Bakery: 40 hours at $95, plus $300 hosting setup, due on receipt",
    client: "Bloom Bakery",
    due: "on receipt",
    currency: "USD",
    lines: [
      { desc: "Website development", qty: 40, rate: 95 },
      { desc: "Hosting setup", qty: 1, rate: 300 },
    ],
  },
];

const fmt = (n: number, c: Example["currency"]) =>
  new Intl.NumberFormat(c === "EUR" ? "de-DE" : "en-US", { style: "currency", currency: c }).format(n);

type Phase = "typing" | "thinking" | "done";

/** The hero's live demo: types a prompt, "thinks", then builds the invoice line by line. */
export default function HeroDemo() {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [shown, setShown] = useState(0); // invoice rows revealed
  const [auto, setAuto] = useState(true);

  const ex = EXAMPLES[index];

  // Respect reduced motion: show the finished invoice straight away.
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      if (typed < ex.prompt.length) t = setTimeout(() => setTyped((n) => n + 1), 28);
      else t = setTimeout(() => setPhase("thinking"), 350);
    } else if (phase === "thinking") {
      t = setTimeout(() => setPhase("done"), 1100);
    } else if (shown < ex.lines.length + 2) {
      t = setTimeout(() => setShown((n) => n + 1), 260);
    } else if (auto) {
      t = setTimeout(() => select((index + 1) % EXAMPLES.length, true), 4200);
    }
    return () => clearTimeout(t);
  }, [phase, typed, shown, index, auto, reduced, ex]);

  function select(i: number, keepAuto = false) {
    setIndex(i);
    setTyped(0);
    setShown(0);
    setPhase("typing");
    if (!keepAuto) setAuto(false);
  }

  const isDone = reduced || phase === "done";
  const rows = reduced ? ex.lines.length + 2 : shown;
  const subtotal = ex.lines.reduce((a, l) => a + l.qty * l.rate, 0);
  const tax = ex.taxRate ? (subtotal * ex.taxRate) / 100 : 0;
  const text = reduced ? ex.prompt : ex.prompt.slice(0, typed);

  return (
    <div className="relative">
      {/* Decorative sparkles */}
      <Sparkle className="animate-twinkle absolute -left-4 -top-6 h-8 w-8 text-accent" />
      <Sparkle className="animate-twinkle absolute -right-3 top-1/3 h-5 w-5 text-brand/60 [animation-delay:1.2s]" />
      <Sparkle className="animate-twinkle absolute -bottom-5 left-1/4 h-6 w-6 text-accent/70 [animation-delay:0.6s]" />

      <div className="relative rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-2xl shadow-brand/10 backdrop-blur sm:p-5">
        {/* Example picker */}
        <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Example prompts">
          {EXAMPLES.map((e, i) => (
            <button
              key={e.label}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => select(i)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                i === index
                  ? "bg-brand text-white shadow-sm shadow-brand/30"
                  : "bg-slate-100 text-slate-600 hover:bg-brand-soft hover:text-brand"
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>

        {/* Prompt */}
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700 ring-1 ring-slate-200">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">You type</span>
          <p className="min-h-[2.75rem]">
            “{text}
            {phase === "typing" && !reduced && <span className="caret ml-px inline-block h-4 w-0.5 translate-y-0.5 bg-brand" />}
            {(isDone || phase === "thinking") && "”"}
          </p>
        </div>

        {/* AI status */}
        <div className="my-3 flex items-center justify-center gap-2 text-xs font-medium" aria-live="polite">
          {phase === "thinking" && !reduced ? (
            <>
              <LogoMark className="h-5 w-auto" animated />
              <span className="text-brand">Drafting your invoice…</span>
            </>
          ) : isDone ? (
            <span className="flex items-center gap-1.5 text-accent">
              <Sparkle className="h-3.5 w-3.5" /> Ready in seconds
            </span>
          ) : (
            <span className="text-slate-400">↓</span>
          )}
        </div>

        {/* Invoice */}
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          {phase === "thinking" && !reduced ? (
            <div className="space-y-3" aria-hidden>
              <div className="shimmer h-8 rounded-md" />
              <div className="shimmer h-4 rounded-md" />
              <div className="shimmer h-4 w-2/3 rounded-md" />
              <div className="shimmer h-5 rounded-md" />
            </div>
          ) : !isDone ? (
            <div className="grid h-[8.5rem] place-items-center text-sm text-slate-300">Your invoice appears here</div>
          ) : (
            <>
              <div className="animate-rise flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <div className="text-xs text-slate-400">Bill to</div>
                  <div className="font-semibold text-navy">{ex.client}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Due</div>
                  <div className="font-medium text-navy">{ex.due}</div>
                </div>
              </div>
              <div className="divide-y divide-slate-50">
                {ex.lines.map(
                  (l, i) =>
                    rows > i && (
                      <div key={l.desc} className="animate-rise flex justify-between gap-3 py-2.5 text-sm text-slate-700">
                        <span>
                          {l.desc} · {l.qty} × {fmt(l.rate, ex.currency)}
                        </span>
                        <span className="tabular-nums">{fmt(l.qty * l.rate, ex.currency)}</span>
                      </div>
                    ),
                )}
              </div>
              {rows > ex.lines.length && tax > 0 && (
                <div className="animate-rise flex justify-between border-t border-slate-100 pt-2.5 text-sm text-slate-500">
                  <span>VAT {ex.taxRate}%</span>
                  <span className="tabular-nums">{fmt(tax, ex.currency)}</span>
                </div>
              )}
              {rows > ex.lines.length + 1 && (
                <div className="animate-rise mt-2 flex justify-between border-t border-slate-100 pt-3 font-semibold text-navy">
                  <span>Total</span>
                  <span className="tabular-nums">{fmt(subtotal + tax, ex.currency)}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
