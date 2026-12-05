import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiGet } from "@/lib/api";
import { CONTACT_EMAIL, getPlan, PAID_PLAN_IDS, type AccountInfo } from "@/lib/plans";

export const metadata: Metadata = { title: "Account — PromptToInvoice" };

/** GET /api/account/details */
type Account = Omit<AccountInfo, "planName"> & {
  user: { id: string; email: string; name: string };
  seatId: string | null;
  subscription: { id: string; status: string; cancelAtPeriodEnd: boolean; currentPeriodEnd: string | null } | null;
  team: { total: number; members: { id: string; name: string; email: string }[]; inviteUrl: string } | null;
};

const NOTICES: Record<string, { tone: "ok" | "warn"; text: string }> = {
  plan_changed: { tone: "ok", text: "Your plan was changed. The prorated difference was charged or credited right away." },
  already_on_plan: { tone: "warn", text: "You’re already on that plan." },
  member_cannot_change: { tone: "warn", text: "Only the team owner can change the plan." },
  no_billing: { tone: "warn", text: "Billing is managed by whoever purchased the plan." },
  joined: { tone: "ok", text: "You joined the team. Business features are now on for your account." },
  already_on_team: { tone: "warn", text: "You’re already on that team." },
  own_team: { tone: "warn", text: "That’s your own team’s invite link. Send it to a teammate instead." },
  seat_removed: { tone: "ok", text: "Seat removed. That teammate is back on Starter." },
  left_team: { tone: "ok", text: "You left the team." },
  not_allowed: { tone: "warn", text: "You don’t have permission to do that." },
  error: { tone: "warn", text: "Something went wrong. Please try again." },
};

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-bold text-navy">Account</h1>
      <Suspense fallback={<div className={card}>Loading your plan…</div>}>
        <AccountDetails searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const card = "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6";
const btn = "rounded-full px-4 py-2 text-sm font-medium";
const primary = `${btn} bg-brand text-white hover:bg-brand-dark`;
const secondary = `${btn} border border-slate-200 text-navy hover:bg-slate-50`;

async function AccountDetails({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const [{ notice }, account] = await Promise.all([
    searchParams,
    apiGet<Account>("/account/details", { loginNext: "/account" }),
  ]);
  if (!account) {
    return <div className={card}>We couldn’t load your account. Please refresh the page.</div>;
  }
  const usage = account.usage;
  const info = typeof notice === "string" ? NOTICES[notice] : undefined;
  const plan = getPlan(account.plan)!;
  const ent = account.entitlements;
  const sub = account.subscription;
  const isPaid = account.plan !== "starter";

  return (
    <>
      {info && (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            info.tone === "ok" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
          }`}
        >
          {info.text}
        </p>
      )}

      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Current plan</div>
            <div className="mt-1 text-2xl font-bold text-navy">{plan.name}</div>
            <p className="mt-1 text-sm text-slate-500">
              {account.role === "member"
                ? "Team seat on a Business plan"
                : isPaid
                  ? `${plan.priceLabel}/month`
                  : "Free"}
              {sub?.status === "past_due" && " · ⚠ Payment failed, please update your card"}
              {sub?.cancelAtPeriodEnd && sub.currentPeriodEnd && ` · Ends ${formatDate(sub.currentPeriodEnd)}`}
              {isPaid && !sub?.cancelAtPeriodEnd && sub?.currentPeriodEnd && account.role === "owner" &&
                ` · Renews ${formatDate(sub.currentPeriodEnd)}`}
            </p>
            {account.role === "owner" && !isPaid && sub && (
              <p className="mt-1 text-sm text-amber-700">Your previous subscription is no longer active.</p>
            )}
          </div>
          {account.role === "owner" && (
            <form action="/api/portal" method="post">
              <button type="submit" className={secondary}>
                Manage billing
              </button>
            </form>
          )}
        </div>

        {ent.monthlyInvoiceLimit !== null && (
          <div className="mt-6">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">AI invoices this month</span>
              <span className="font-medium text-navy">
                {usage.used} / {ent.monthlyInvoiceLimit}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${Math.min(100, (usage.used / ent.monthlyInvoiceLimit) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
          {plan.features.map((f) => (
            <li key={f} className="flex gap-2 text-slate-700">
              <span className="text-brand">✓</span>
              {f}
            </li>
          ))}
        </ul>

        <PlanChoices account={account} />
      </section>

      {account.team && <Team team={account.team} />}

      {account.role === "member" && account.seatId && (
        <section className={card}>
          <h2 className="font-semibold text-navy">Team</h2>
          <p className="mt-1 text-sm text-slate-500">
            You’re using a seat on a Business plan. The plan owner manages billing and seats.
          </p>
          <form action="/api/team/remove" method="post" className="mt-4">
            <input type="hidden" name="seat" value={account.seatId} />
            <button type="submit" className={secondary}>
              Leave team
            </button>
          </form>
        </section>
      )}

      <section className={card}>
        <h2 className="font-semibold text-navy">
          Support
          {ent.prioritySupport && (
            <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-xs font-medium text-brand">Priority</span>
          )}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {ent.prioritySupport
            ? "Business requests go to the front of the queue. We aim to reply within 4 business hours."
            : "We usually reply within 2 business days."}
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            ent.prioritySupport
              ? `[Priority] PromptToInvoice support (${sub?.id ?? "business"})`
              : "PromptToInvoice support",
          )}`}
          className={`${secondary} mt-4 inline-block`}
        >
          Email support
        </a>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-navy">Signed in</h2>
        <p className="mt-1 text-sm text-slate-500">
          {account.user.name} · {account.user.email}
        </p>
        <form action="/api/auth/logout" method="post" className="mt-4">
          <button type="submit" className={secondary}>
            Sign out
          </button>
        </form>
      </section>
    </>
  );
}

function PlanChoices({ account }: { account: Account }) {
  if (account.role === "member") return null;
  const others = PAID_PLAN_IDS.filter((id) => id !== account.plan);
  const isPaid = account.plan !== "starter";

  return (
    <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
      {others.map((id) => {
        const p = getPlan(id)!;
        const upgrade = (p.amount ?? 0) > (getPlan(account.plan)?.amount ?? 0);
        return (
          <form key={id} action="/api/checkout" method="post">
            <input type="hidden" name="plan" value={id} />
            <button type="submit" className={upgrade ? primary : secondary}>
              {isPaid ? (upgrade ? `Upgrade to ${p.name}` : `Switch to ${p.name}`) : `Get ${p.name}`} · {p.priceLabel}/mo
            </button>
          </form>
        );
      })}
      <Link href="/#pricing" className={`${btn} text-slate-500 hover:text-navy`}>
        Compare plans
      </Link>
    </div>
  );
}

function Team({ team }: { team: NonNullable<Account["team"]> }) {
  const seats = team.members;
  const total = team.total;
  const free = total - 1 - seats.length;
  const inviteUrl = team.inviteUrl;

  return (
    <section className={card}>
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold text-navy">Team seats</h2>
        <span className="text-sm text-slate-500">
          {seats.length + 1} of {total} used
        </span>
      </div>
      <ul className="mt-4 divide-y divide-slate-100 text-sm">
        <li className="flex justify-between py-2.5">
          <span className="text-navy">You</span>
          <span className="text-slate-400">Owner</span>
        </li>
        {seats.map((s) => (
          <li key={s.id} className="flex items-center justify-between py-2.5">
            <span className="text-navy">
              {s.name} <span className="text-slate-400">· {s.email}</span>
            </span>
            <form action="/api/team/remove" method="post">
              <input type="hidden" name="seat" value={s.id} />
              <button type="submit" className="text-slate-400 hover:text-red-600">
                Remove
              </button>
            </form>
          </li>
        ))}
      </ul>
      {free > 0 ? (
        <details className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
          <summary className="cursor-pointer font-medium text-brand">Invite a teammate</summary>
          <p className="mt-2 text-slate-500">
            Send this link to a teammate. It works for 7 days and each person who opens it takes one seat
            ({free} left).
          </p>
          <input
            readOnly
            value={inviteUrl}
            className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-navy"
            aria-label="Invite link"
          />
        </details>
      ) : (
        <p className="mt-4 text-sm text-slate-500">All seats are in use. Remove a teammate to free one up.</p>
      )}
    </section>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
