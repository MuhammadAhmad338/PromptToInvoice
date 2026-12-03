import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type Stripe from "stripe";
import {
  ENTITLEMENTS,
  getPlan,
  type AccountInfo,
  type Entitlements,
  type PlanId,
} from "@/lib/plans";
import { getStripe, planFromSubscription } from "@/lib/stripe";

/*
 * Accountless plan access.
 *
 * There is no login or database yet, so a browser proves its plan with a signed, httpOnly
 * cookie that points at a Stripe subscription. Stripe stays the source of truth: the
 * subscription is re-checked on the server (cached briefly), so cancellations, plan changes
 * and revoked team seats take effect without trusting the cookie's contents.
 *
 * TODO(auth + database): replace the cookie claim with a user id once accounts exist.
 */

const PLAN_COOKIE = "pti_plan";
const USAGE_COOKIE = "pti_usage";

// ---------- signing ----------

function secret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.STRIPE_SECRET_KEY) {
    return createHmac("sha256", process.env.STRIPE_SECRET_KEY)
      .update("pti-session-v1")
      .digest("hex");
  }
  if (process.env.NODE_ENV !== "production")
    return "pti-dev-only-insecure-secret";
  throw new Error(
    "Set SESSION_SECRET (or STRIPE_SECRET_KEY) to sign session cookies.",
  );
}

function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function verify<T extends { k: string }>(
  token: string | undefined,
  kind: T["k"],
): T | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  const given = Buffer.from(mac, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as T;
    return data.k === kind ? data : null;
  } catch {
    return null;
  }
}

const cookieOptions = (maxAgeDays: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: maxAgeDays * 24 * 60 * 60,
});

// ---------- plan claim ----------

type PlanClaim = {
  k: "plan";
  sub: string;
  cus: string;
  role: "owner" | "member";
  seat?: string;
};

export async function setPlanClaim(claim: Omit<PlanClaim, "k">) {
  (await cookies()).set(
    PLAN_COOKIE,
    sign({ k: "plan", ...claim }),
    cookieOptions(365),
  );
}

export async function clearPlanClaim() {
  (await cookies()).delete(PLAN_COOKIE);
}

// ---------- team seats (stored in subscription metadata) ----------

export type Seat = { id: string; name: string };

export function parseSeats(sub: Stripe.Subscription): Seat[] {
  const raw = sub.metadata?.seats ?? "";
  return raw
    .split(",")
    .filter(Boolean)
    .map((entry) => {
      const [id, ...name] = entry.split(":");
      return { id, name: name.join(":") || "Teammate" };
    });
}

export function serializeSeats(seats: Seat[]): string {
  return seats.map((s) => `${s.id}:${s.name}`).join(",");
}

export function cleanSeatName(name: string): string {
  return (
    name.replace(/[,:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40) ||
    "Teammate"
  );
}

export function newSeatId(): string {
  return randomBytes(6).toString("base64url");
}

type InviteToken = { k: "invite"; sub: string; exp: number };

export function createInviteToken(subscriptionId: string, days = 7): string {
  return sign({
    k: "invite",
    sub: subscriptionId,
    exp: Date.now() + days * 86_400_000,
  });
}

export function readInviteToken(token: string): InviteToken | null {
  const data = verify<InviteToken>(token, "invite");
  return data && data.exp > Date.now() ? data : null;
}

// ---------- subscription lookup (briefly cached per server instance) ----------

const SUB_TTL_MS = 2 * 60 * 1000;
const subCache = new Map<
  string,
  { sub: Stripe.Subscription | null; at: number }
>();

export async function getSubscription(
  id: string,
  fresh = false,
): Promise<Stripe.Subscription | null> {
  await io(); // uses the clock for the cache TTL
  const hit = subCache.get(id);
  if (!fresh && hit && Date.now() - hit.at < SUB_TTL_MS) return hit.sub;
  let sub: Stripe.Subscription | null = null;
  try {
    sub = await getStripe().subscriptions.retrieve(id);
  } catch (error) {
    console.error("Could not load subscription:", error);
    // Keep serving a recent answer if Stripe is briefly unreachable.
    if (hit) return hit.sub;
  }
  subCache.set(id, { sub, at: Date.now() });
  return sub;
}

/** Called by the webhook so changes apply immediately on this instance. */
export function forgetSubscription(id: string) {
  subCache.delete(id);
}

// ---------- current account ----------

export type Account = {
  plan: PlanId;
  role: "none" | "owner" | "member";
  entitlements: Entitlements;
  subscription: Stripe.Subscription | null;
  customerId: string | null;
  seatId: string | null;
};

const STARTER: Account = {
  plan: "starter",
  role: "none",
  entitlements: ENTITLEMENTS.starter,
  subscription: null,
  customerId: null,
  seatId: null,
};

/** The plan this browser is entitled to right now. Never throws; falls back to Starter. */
export async function getCurrentAccount(): Promise<Account> {
  const claim = verify<PlanClaim>(
    (await cookies()).get(PLAN_COOKIE)?.value,
    "plan",
  );
  if (!claim) return STARTER;

  const sub = await getSubscription(claim.sub);
  const plan = sub ? planFromSubscription(sub) : null;
  if (!sub || !plan)
    return { ...STARTER, subscription: sub, customerId: claim.cus };

  if (claim.role === "member") {
    // Team seats are a Business feature, and the seat must still exist.
    const seated = parseSeats(sub).some((s) => s.id === claim.seat);
    if (!seated || ENTITLEMENTS[plan].teamSeats <= 1) return STARTER;
  }

  return {
    plan,
    role: claim.role,
    entitlements: ENTITLEMENTS[plan],
    subscription: sub,
    customerId: claim.cus,
    seatId: claim.seat ?? null,
  };
}

// ---------- monthly usage (Starter quota) ----------

type UsageToken = { k: "usage"; m: string; n: number };

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export async function readUsage(): Promise<{ month: string; used: number }> {
  const data = verify<UsageToken>(
    (await cookies()).get(USAGE_COOKIE)?.value,
    "usage",
  );
  await io(); // the clock is read per request, never captured at prerender
  const month = currentMonth();
  return { month, used: data && data.m === month ? data.n : 0 };
}

export async function incrementUsage(): Promise<number> {
  const { month, used } = await readUsage();
  const next = used + 1;
  (await cookies()).set(
    USAGE_COOKIE,
    sign({ k: "usage", m: month, n: next }),
    cookieOptions(40),
  );
  return next;
}

export async function getAccountInfo(): Promise<AccountInfo> {
  const [account, usage] = await Promise.all([
    getCurrentAccount(),
    readUsage(),
  ]);
  return {
    plan: account.plan,
    planName: getPlan(account.plan)?.name ?? "Starter",
    role: account.role,
    entitlements: account.entitlements,
    usage: { ...usage, limit: account.entitlements.monthlyInvoiceLimit },
  };
}
