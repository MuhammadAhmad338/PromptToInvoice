// TODO: replace with your real sales/support address.
export const CONTACT_EMAIL = "sales@example.com";

export type PlanId = "starter" | "professional" | "business" | "enterprise";

export type Plan = {
  id: PlanId;
  name: string;
  who: string;
  /** Monthly price in USD cents; null = free or custom */
  amount: number | null;
  priceLabel: string;
  featured?: boolean;
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    who: "Freelancers & solo founders",
    amount: null,
    priceLabel: "Free",
    features: ["Up to 5 invoices/month", "1 business profile", "USD / EUR"],
  },
  {
    id: "professional",
    name: "Professional",
    who: "Growing small businesses",
    amount: 1500,
    priceLabel: "$15",
    featured: true,
    features: ["Unlimited invoices", "AI generation", "Branded templates", "Dashboard analytics"],
  },
  {
    id: "business",
    name: "Business",
    who: "Agencies & multi-client teams",
    amount: 3900,
    priceLabel: "$39",
    features: ["Multiple business profiles", "Team seats", "Priority support", "Advanced reporting"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    who: "High-volume organizations",
    amount: null,
    priceLabel: "Custom",
    features: ["API access", "Custom integrations", "SLA", "Dedicated onboarding"],
  },
];

/** Plans that are sold through Stripe Checkout */
export const PAID_PLAN_IDS = ["professional", "business"] as const;
export type PaidPlanId = (typeof PAID_PLAN_IDS)[number];

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}
